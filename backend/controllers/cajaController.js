const db = require('../db');

// ===================== HELPER FUNCTIONS =====================

// Helper para validar saldo suficiente
const validarSaldoSuficiente = async (connection, id_cuenta, monto) => {
  const [cuenta] = await connection.execute(
    'SELECT saldo FROM cuentas WHERE id = ?',
    [id_cuenta]
  );
  
  if (cuenta.length === 0) {
    throw new Error('Cuenta no encontrada');
  }
  
  const saldoActual = parseFloat(cuenta[0].saldo);
  if (saldoActual < parseFloat(monto)) {
    throw new Error(`Saldo insuficiente. Saldo actual: $${saldoActual.toFixed(2)}, Monto requerido: $${parseFloat(monto).toFixed(2)}`);
  }
  
  return true;
};

// Helper para actualizar saldo de cuenta
const actualizarSaldoCuenta = async (connection, id_cuenta, monto, tipo) => {
  const factor = tipo === 'ingreso' ? 1 : -1;
  // Convertir monto a número para evitar problemas con strings
  const montoNum = parseFloat(monto) || 0;
  const montoFinal = montoNum * factor;
  
  // Validate the amount
  if (!Number.isFinite(montoFinal)) {
    throw new Error(`Monto inválido: ${montoFinal}`);
  }
  
  if (Math.abs(montoFinal) > 99999999.99) {
    throw new Error(`Monto fuera de rango permitido: ${montoFinal}`);
  }
  
  await connection.execute(
    'UPDATE cuentas SET saldo = saldo + ? WHERE id = ?',
    [montoFinal, id_cuenta]
  );
};

// Helper para obtener cuentas de empresa con nueva estructura
const obtenerCuentasEmpresa = async (connection, id_empresa) => {
  const [cuentas] = await connection.execute(
    'SELECT id, nombre, tipo, saldo FROM cuentas WHERE id_empresa = ? AND activa = 1 ORDER BY tipo',
    [id_empresa]
  );
  
  return {
    cajaChica: cuentas.find(c => c.tipo === 'caja_chica'),
    cajaFuerte: cuentas.find(c => c.tipo === 'caja_fuerte'),
    banco: cuentas.find(c => c.tipo === 'banco'),
    prestamos: cuentas.find(c => c.tipo === 'prestamos'),
    utilidades: cuentas.find(c => c.tipo === 'utilidades'),
    gastos: cuentas.find(c => c.tipo === 'gastos'),
    todas: cuentas
  };
};

// ===== CUENTAS =====
exports.getCuentasByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  try {
    const [rows] = await db.execute(
      'SELECT * FROM cuentas WHERE id_empresa = ? ORDER BY nombre', 
      [id_empresa]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener cuentas', error });
  }
};

exports.createCuenta = async (req, res) => {
  const { id_empresa, nombre, tipo, saldoInicial, descripcion } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO cuentas (id_empresa, nombre, tipo, saldo, saldoInicial, descripcion, fechaCreacion) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [id_empresa, nombre, tipo, saldoInicial, saldoInicial, descripcion]
    );
    res.status(201).json({ mensaje: 'Cuenta creada correctamente', id: result.insertId });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear cuenta', error });
  }
};

exports.updateCuenta = async (req, res) => {
  const { id } = req.params;
  const { nombre, tipo, descripcion } = req.body;
  try {
    await db.execute(
      'UPDATE cuentas SET nombre = ?, tipo = ?, descripcion = ? WHERE id = ?',
      [nombre, tipo, descripcion, id]
    );
    res.json({ mensaje: 'Cuenta actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar cuenta', error });
  }
};

// ===== MOVIMIENTOS DE CAJA =====
exports.getMovimientosByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  const { fecha_inicio, fecha_fin, tipo, id_cuenta } = req.query;
  
  let query = `
    SELECT m.*, c.nombre as cuenta_nombre, c.tipo as cuenta_tipo,
           CASE 
             WHEN m.id_cliente IS NOT NULL THEN (
               SELECT CONCAT(cl.nombres, ' ', cl.apellidoPaterno, ' ', COALESCE(cl.apellidoMaterno, ''))
               FROM clientes cl WHERE cl.id = m.id_cliente
             )
             ELSE NULL
           END as cliente_nombre,
           CASE 
             WHEN m.id_prestamo IS NOT NULL THEN (
               SELECT p.folio FROM prestamos p WHERE p.id = m.id_prestamo
             )
             ELSE NULL
           END as prestamo_folio
    FROM movimientos_caja m
    LEFT JOIN cuentas c ON m.id_cuenta = c.id
    WHERE m.id_empresa = ? AND c.tipo != 'utilidades'
  `;
  let params = [id_empresa];
  
  if (fecha_inicio) {
    query += ' AND DATE(m.fecha) >= ?';
    params.push(fecha_inicio);
  }
  if (fecha_fin) {
    query += ' AND DATE(m.fecha) <= ?';
    params.push(fecha_fin);
  }
  if (tipo) {
    query += ' AND m.tipo = ?';
    params.push(tipo);
  }
  if (id_cuenta) {
    query += ' AND m.id_cuenta = ?';
    params.push(id_cuenta);
  }
  
  query += ' ORDER BY m.fecha DESC, m.id DESC';
  
  try {
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener movimientos:', error);
    res.status(500).json({ mensaje: 'Error al obtener movimientos', error: error.message });
  }
};

exports.createMovimiento = async (req, res) => {
  const { 
    id_empresa, 
    id_cuenta, 
    tipo, 
    monto, 
    concepto, 
    descripcion, 
    referencia,
    id_prestamo = null,
    id_cliente = null,
    usuario = 'sistema'
  } = req.body;
  
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Validar saldo suficiente para gastos
    if (tipo === 'gasto') {
      await validarSaldoSuficiente(connection, id_cuenta, monto);
    }
    
    // Insertar movimiento
    const [result] = await connection.execute(
      `INSERT INTO movimientos_caja 
       (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, referencia, id_prestamo, id_cliente, usuario, fecha) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id_empresa, id_cuenta, tipo, monto, concepto, descripcion, referencia, id_prestamo, id_cliente, usuario]
    );
    
    // Actualizar saldo de la cuenta
    await actualizarSaldoCuenta(connection, id_cuenta, monto, tipo);
    
    await connection.commit();
    res.status(201).json({ mensaje: 'Movimiento registrado correctamente', id: result.insertId });
  } catch (error) {
    await connection.rollback();
    console.error('Error al registrar movimiento:', error);
    
    // Si es error de saldo insuficiente, devolver código específico
    if (error.message.includes('Saldo insuficiente')) {
      res.status(400).json({ 
        mensaje: error.message,
        codigo: 'SALDO_INSUFICIENTE',
        sugerencia: 'Realice una transferencia desde caja fuerte o banco'
      });
    } else {
      res.status(500).json({ mensaje: 'Error al registrar movimiento', error: error.message });
    }
  } finally {
    connection.release();
  }
};

// ===== TRANSFERENCIAS ENTRE CUENTAS =====
exports.createTransferencia = async (req, res) => {
  const { 
    id_empresa, 
    id_cuenta_origen, 
    id_cuenta_destino, 
    monto, 
    concepto, 
    descripcion,
    referencia,
    usuario = 'sistema'
  } = req.body;
  
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Validar que las cuentas sean diferentes
    if (id_cuenta_origen === id_cuenta_destino) {
      throw new Error('Las cuentas de origen y destino deben ser diferentes');
    }
    
    // Validar saldo suficiente en cuenta origen
    await validarSaldoSuficiente(connection, id_cuenta_origen, monto);
    
    // Obtener nombres de las cuentas para los conceptos
    const [cuentas] = await connection.execute(
      'SELECT id, nombre FROM cuentas WHERE id IN (?, ?)',
      [id_cuenta_origen, id_cuenta_destino]
    );
    
    const cuentaOrigen = cuentas.find(c => c.id == id_cuenta_origen);
    const cuentaDestino = cuentas.find(c => c.id == id_cuenta_destino);
    
    // Registrar movimiento de salida (gasto en cuenta origen)
    await connection.execute(
      `INSERT INTO movimientos_caja 
       (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, referencia, usuario, fecha) 
       VALUES (?, ?, 'gasto', ?, ?, ?, ?, ?, NOW())`,
      [
        id_empresa, 
        id_cuenta_origen, 
        monto, 
        concepto || `Transferencia a ${cuentaDestino.nombre}`,
        descripcion,
        referencia,
        usuario
      ]
    );
    
    // Registrar movimiento de entrada (ingreso en cuenta destino)
    await connection.execute(
      `INSERT INTO movimientos_caja 
       (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, referencia, usuario, fecha) 
       VALUES (?, ?, 'ingreso', ?, ?, ?, ?, ?, NOW())`,
      [
        id_empresa, 
        id_cuenta_destino, 
        monto, 
        concepto || `Transferencia desde ${cuentaOrigen.nombre}`,
        descripcion,
        referencia,
        usuario
      ]
    );
    
    // Actualizar saldos
    await actualizarSaldoCuenta(connection, id_cuenta_origen, monto, 'gasto');
    await actualizarSaldoCuenta(connection, id_cuenta_destino, monto, 'ingreso');
    
    await connection.commit();
    res.status(201).json({ 
      mensaje: 'Transferencia realizada correctamente',
      detalle: `$${parseFloat(monto).toFixed(2)} transferidos de ${cuentaOrigen.nombre} a ${cuentaDestino.nombre}`
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error al realizar transferencia:', error);
    
    if (error.message.includes('Saldo insuficiente')) {
      res.status(400).json({ 
        mensaje: error.message,
        codigo: 'SALDO_INSUFICIENTE'
      });
    } else {
      res.status(500).json({ mensaje: 'Error al realizar transferencia', error: error.message });
    }
  } finally {
    connection.release();
  }
};

// ===== RESUMEN DE CAJA =====
exports.getResumenCaja = async (req, res) => {
  const { id_empresa } = req.params;
  const fecha = req.query.fecha || new Date().toISOString().split('T')[0];
  
  try {
    const connection = await db.getConnection();
    
    // Obtener todas las cuentas
    const cuentas = await obtenerCuentasEmpresa(connection, id_empresa);
    
    // Movimientos del día
    const [movimientosHoy] = await connection.execute(
      `SELECT tipo, SUM(monto) as total 
       FROM movimientos_caja 
       WHERE id_empresa = ? AND DATE(fecha) = ? 
       GROUP BY tipo`,
      [id_empresa, fecha]
    );
    
    // Resumen por concepto (últimos 7 días) con clasificación de utilidades
    const [conceptos] = await connection.execute(
      `SELECT concepto, tipo, SUM(monto) as total, COUNT(*) as cantidad,
              CASE 
                WHEN concepto IN ('Utilidades por intereses', 'Pago de intereses', 'Refrendo de préstamo') THEN 'utilidad'
                WHEN concepto = 'Préstamo otorgado' THEN 'prestamo'
                WHEN concepto = 'Recuperación de capital' THEN 'capital'
                ELSE 'otros'
              END as categoria
       FROM movimientos_caja 
       WHERE id_empresa = ? AND fecha >= DATE_SUB(?, INTERVAL 7 DAY)
       GROUP BY concepto, tipo
       ORDER BY total DESC`,
      [id_empresa, fecha]
    );
    
    // Calcular utilidades totales (solo intereses y conceptos de ganancia)
    const utilidadesTotales = conceptos
      .filter(c => c.categoria === 'utilidad' && c.tipo === 'ingreso')
      .reduce((sum, concepto) => sum + parseFloat(concepto.total), 0);
    
    connection.release();
    
    const ingresosDia = movimientosHoy.find(m => m.tipo === 'ingreso')?.total || 0;
    const gastosDia = movimientosHoy.find(m => m.tipo === 'gasto')?.total || 0;
    const balanceDia = parseFloat(ingresosDia) - parseFloat(gastosDia);
    
    const resumen = {
      // Efectivo total disponible
      efectivoTotal: (parseFloat(cuentas.cajaChica?.saldo || 0) + parseFloat(cuentas.cajaFuerte?.saldo || 0)),
      
      // Cuentas individuales con nueva estructura
      cuentas: {
        cajaChica: parseFloat(cuentas.cajaChica?.saldo || 0),
        cajaFuerte: parseFloat(cuentas.cajaFuerte?.saldo || 0),
        banco: parseFloat(cuentas.banco?.saldo || 0),
        prestamos: parseFloat(cuentas.prestamos?.saldo || 0),
        utilidades: parseFloat(cuentas.utilidades?.saldo || 0),
        gastos: parseFloat(cuentas.gastos?.saldo || 0)
      },
      
      // Lista completa de cuentas para componentes
      todasLasCuentas: cuentas.todas.map(cuenta => ({
        ...cuenta,
        saldo: parseFloat(cuenta.saldo)
      })),
      
      // Movimientos del día
      movimientosHoy: {
        ingresos: parseFloat(ingresosDia),
        gastos: parseFloat(gastosDia),
        balance: balanceDia
      },
      
      // Conceptos con categorización
      conceptos: conceptos.map(concepto => ({
        ...concepto,
        total: parseFloat(concepto.total),
        cantidad: parseInt(concepto.cantidad)
      })),
      
      // Métricas adicionales actualizadas
      metricas: {
        dineroEnPrestamos: parseFloat(cuentas.prestamos?.saldo || 0),
        efectivoDisponible: parseFloat(cuentas.cajaChica?.saldo || 0),
        efectivoEnBoveda: parseFloat(cuentas.cajaFuerte?.saldo || 0),
        dineroEnBanco: parseFloat(cuentas.banco?.saldo || 0),
        utilidadesAcumuladas: parseFloat(cuentas.utilidades?.saldo || 0),
        gastosAcumulados: parseFloat(cuentas.gastos?.saldo || 0),
        utilidadesGeneradas: utilidadesTotales
      }
    };
    
    res.json(resumen);
  } catch (error) {
    console.error('Error al obtener resumen de caja:', error);
    res.status(500).json({ mensaje: 'Error al obtener resumen de caja', error: error.message });
  }
};

// ===== OPERACIONES ESPECIALES DE PRÉSTAMOS =====

// Función para manejar movimientos de préstamos (llamada desde prestamoController)
exports.procesarMovimientoPrestamo = async (connection, datosMovimiento) => {
  const {
    id_empresa, 
    tipo_operacion, // 'otorgar', 'pago_total', 'pago_parcial', 'refrendo'
    monto_prestamo = 0,
    monto_capital = 0,
    monto_intereses = 0,
    id_prestamo,
    id_cliente,
    folio,
    usuario
  } = datosMovimiento;

  const cuentas = await obtenerCuentasEmpresa(connection, id_empresa);
  
  switch (tipo_operacion) {
    case 'otorgar':
      // Validar saldo suficiente en caja chica antes de otorgar préstamo
      await validarSaldoSuficiente(connection, cuentas.cajaChica.id, monto_prestamo);
      
      // Dinero sale de caja chica como transferencia (no gasto) y va a préstamos
      await connection.execute(
        `INSERT INTO movimientos_caja 
         (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
         VALUES (?, ?, 'transferencia', ?, 'Préstamo otorgado', ?, ?, ?, ?, NOW())`,
        [id_empresa, cuentas.cajaChica.id, monto_prestamo, `Préstamo ${folio}`, id_prestamo, id_cliente, usuario]
      );
      
      await connection.execute(
        `INSERT INTO movimientos_caja 
         (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
         VALUES (?, ?, 'ingreso', ?, 'Capital prestado', ?, ?, ?, ?, NOW())`,
        [id_empresa, cuentas.prestamos.id, monto_prestamo, `Préstamo ${folio}`, id_prestamo, id_cliente, usuario]
      );
      
      // Actualizar saldos (usando 'gasto' internamente para restar de caja chica, pero registrado como 'transferencia')
      await actualizarSaldoCuenta(connection, cuentas.cajaChica.id, monto_prestamo, 'gasto');
      await actualizarSaldoCuenta(connection, cuentas.prestamos.id, monto_prestamo, 'ingreso');
      break;
      
    case 'pago_total':
    case 'pago_parcial':
      // Solo el capital se descuenta de la cuenta préstamos
      if (monto_capital > 0) {
        await connection.execute(
          `INSERT INTO movimientos_caja 
           (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
           VALUES (?, ?, 'gasto', ?, 'Capital recuperado', ?, ?, ?, ?, NOW())`,
          [id_empresa, cuentas.prestamos.id, monto_capital, `${tipo_operacion} - Folio: ${folio}`, id_prestamo, id_cliente, usuario]
        );
        
        await actualizarSaldoCuenta(connection, cuentas.prestamos.id, monto_capital, 'gasto');
      }
      
      // El total del pago (capital + intereses) va a caja chica como efectivo recibido
      // Convertir a números para evitar concatenación de strings
      const capitalNum = parseFloat(monto_capital) || 0;
      const interesesNum = parseFloat(monto_intereses) || 0;
      const totalPago = capitalNum + interesesNum;
      
      
      await connection.execute(
        `INSERT INTO movimientos_caja 
         (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
         VALUES (?, ?, 'ingreso', ?, 'Pago recibido', ?, ?, ?, ?, NOW())`,
        [id_empresa, cuentas.cajaChica.id, totalPago, `${tipo_operacion} - Folio: ${folio}`, id_prestamo, id_cliente, usuario]
      );
      
      await actualizarSaldoCuenta(connection, cuentas.cajaChica.id, totalPago, 'ingreso');
      
      // Registrar las utilidades por separado (solo los intereses)
      if (monto_intereses > 0) {
        await connection.execute(
          `INSERT INTO movimientos_caja 
           (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
           VALUES (?, ?, 'ingreso', ?, 'Utilidades por intereses', ?, ?, ?, ?, NOW())`,
          [id_empresa, cuentas.utilidades.id, monto_intereses, `${tipo_operacion} - Folio: ${folio}`, id_prestamo, id_cliente, usuario]
        );
        
        await actualizarSaldoCuenta(connection, cuentas.utilidades.id, monto_intereses, 'ingreso');
      }
      break;
      
    case 'refrendo':
      // El refrendo va directo a caja chica como efectivo recibido
      await connection.execute(
        `INSERT INTO movimientos_caja 
         (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
         VALUES (?, ?, 'ingreso', ?, 'Refrendo recibido', ?, ?, ?, ?, NOW())`,
        [id_empresa, cuentas.cajaChica.id, monto_intereses, `Refrendo - Folio: ${folio}`, id_prestamo, id_cliente, usuario]
      );
      
      await actualizarSaldoCuenta(connection, cuentas.cajaChica.id, monto_intereses, 'ingreso');
      
      // Y también se registra como utilidad
      await connection.execute(
        `INSERT INTO movimientos_caja 
         (id_empresa, id_cuenta, tipo, monto, concepto, descripcion, id_prestamo, id_cliente, usuario, fecha) 
         VALUES (?, ?, 'ingreso', ?, 'Utilidades por refrendo', ?, ?, ?, ?, NOW())`,
        [id_empresa, cuentas.utilidades.id, monto_intereses, `Refrendo - Folio: ${folio}`, id_prestamo, id_cliente, usuario]
      );
      
      await actualizarSaldoCuenta(connection, cuentas.utilidades.id, monto_intereses, 'ingreso');
      break;
  }
};
