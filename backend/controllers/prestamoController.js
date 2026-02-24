const db = require('../db');
const cajaController = require('./cajaController');

// ===================== HELPER FUNCTIONS =====================

// Helper para obtener préstamo con información completa
const obtenerPrestamoCompleto = async (connection, id) => {
  const [prestamos] = await connection.execute(`
    SELECT p.*, pl.diasPlazo, pl.diasComer, pl.iva, pl.interes, 
           pl.almacenamientoPorc, pl.almacenamientoFijo, pl.valorComercial
    FROM prestamos p
    JOIN plazos pl ON p.id_plazo = pl.id
    WHERE p.id = ?
  `, [id]);

  if (prestamos.length === 0) {
    throw new Error('Préstamo no encontrado');
  }

  return prestamos[0];
};

// Helper para obtener cuentas de empresa
// Helper para calcular valores base del préstamo
const calcularValoresBase = (precio, plazo) => {
  const avaluo = precio * plazo.valorComercial;
  const intereses = precio * (plazo.interes / 100);

  let almacenaje = 0;
  if (plazo.almacenamientoPorc > 0) {
    almacenaje = parseFloat(precio * (plazo.almacenamientoPorc / 100));
  } else {
    almacenaje = parseFloat(plazo.almacenamientoFijo);
  }

  const iva = (intereses + almacenaje) * (plazo.iva / 100);
  const refrendo = iva + intereses + almacenaje;
  
  return {
    avaluo: Math.round(avaluo * 100) / 100,
    intereses: Math.round(intereses * 100) / 100,
    almacenaje: Math.round(almacenaje * 100) / 100,
    iva: Math.round(iva * 100) / 100,
    refrendo: Math.round(refrendo * 100) / 100,
    total: Math.round((precio + intereses + iva + almacenaje) * 100) / 100
  };
};

// Helper para registrar movimiento de caja
// Helper para obtener pagos realizados
const obtenerPagosRealizados = async (connection, id_prestamo, incluirRefrendos = false) => {
  const tipoCondicion = incluirRefrendos ? '' : 'AND tipo != "refrendo"';
  const [pagos] = await connection.execute(
    `SELECT SUM(monto) as totalPagado, COUNT(*) as numeroPagos 
     FROM pagos_prestamos 
     WHERE id_prestamo = ? ${tipoCondicion}`,
    [id_prestamo]
  );
  
  return {
    totalPagado: parseFloat(pagos[0]?.totalPagado) || 0,
    numeroPagos: parseInt(pagos[0]?.numeroPagos) || 0
  };
};

// Función helper para calcular intereses generados hasta la fecha
const calcularInteresesGenerados = (prestamo, plazo, fechaHasta = new Date()) => {
  const fechaEmision = new Date(prestamo.fecha_emision);
  const diasTranscurridos = Math.floor((fechaHasta - fechaEmision) / (1000 * 60 * 60 * 24));
  const mitadPlazo = Math.floor(plazo.diasPlazo / 2);

  let interesCobrar = 0;
  if (diasTranscurridos <= mitadPlazo) {
    interesCobrar = prestamo.intereses * 0.5;
  } else {
    interesCobrar = (prestamo.intereses / plazo.diasPlazo) * diasTranscurridos;
    interesCobrar = Math.max(interesCobrar, prestamo.intereses * 0.5); // nunca menos del 50%
  }

  // Calcular almacenaje proporcionalmente basado en días transcurridos
  let almacenajeCobrar = 0;
  if (diasTranscurridos <= mitadPlazo) {
    almacenajeCobrar = prestamo.almacenaje * 0.5;
  } else {
    almacenajeCobrar = (prestamo.almacenaje / plazo.diasPlazo) * diasTranscurridos;
    almacenajeCobrar = Math.max(almacenajeCobrar, prestamo.almacenaje * 0.5); // nunca menos del 50%
  }
  
  // Asegurar que el IVA esté en formato correcto (convertir a decimal si es necesario)
  let ivaDecimal = parseFloat(plazo.iva);
  if (ivaDecimal > 1) {
    ivaDecimal = ivaDecimal / 100; // Si es mayor a 1, asumir que está en porcentaje
  }
  
  // Forzar conversión a números para evitar problemas de concatenación
  const interesesNum = parseFloat(interesCobrar) || 0;
  const almacenajeNum = parseFloat(almacenajeCobrar) || 0;
  const ivaNum = parseFloat(ivaDecimal) || 0;
  
  const ivaCobrar = (interesesNum + almacenajeNum) * ivaNum;
  
  const result = {
    intereses: interesesNum,
    almacenaje: almacenajeNum,
    iva: ivaCobrar,
    total: interesesNum + almacenajeNum + ivaCobrar
  };
  
  
  
  return result;
};

// Obtener todos los préstamos de una empresa
const obtenerPrestamos = async (req, res) => {
  try {
    const { id_empresa } = req.params;
    const { estado, cliente, categoria, fecha_inicio, fecha_fin } = req.query;

    let query = `
      SELECT 
        p.*,
        c.nombres, c.apellidoPaterno, c.apellidoMaterno,
        pl.nombre as plazo_nombre,
        u.nombre as ubicacion_nombre,
        cat.nombre as categoria_nombre,
        DATEDIFF(CURDATE(), p.fecha_vencimiento) as dias_vencido
      FROM prestamos p
      JOIN clientes c ON p.id_cliente = c.id
      JOIN plazos pl ON p.id_plazo = pl.id
      JOIN ubicaciones u ON p.id_ubicacion = u.id
      JOIN categorias cat ON p.id_categoria = cat.id
      WHERE p.id_empresa = ?
    `;

    const params = [id_empresa];

    if (estado) {
      query += ' AND p.estado = ?';
      params.push(estado);
    }

    if (cliente) {
      query += ' AND (c.nombres LIKE ? OR c.apellidoPaterno LIKE ? OR c.apellidoMaterno LIKE ?)';
      const clientePattern = `%${cliente}%`;
      params.push(clientePattern, clientePattern, clientePattern);
    }

    if (categoria) {
      query += ' AND p.id_categoria = ?';
      params.push(categoria);
    }

    if (fecha_inicio && fecha_fin) {
      query += ' AND p.fecha_emision BETWEEN ? AND ?';
      params.push(fecha_inicio, fecha_fin);
    }

    query += ' ORDER BY p.fecha_creacion DESC';

    const [prestamos] = await db.execute(query, params);
    res.json(prestamos);
  } catch (error) {
    console.error('Error al obtener préstamos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener préstamos que vencen hoy
const obtenerPrestamosVencenHoy = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const query = `
      SELECT 
        p.*,
        c.nombres, c.apellidoPaterno, c.apellidoMaterno, c.telPrincipal,
        pl.nombre as plazo_nombre,
        u.nombre as ubicacion_nombre,
        cat.nombre as categoria_nombre
      FROM prestamos p
      JOIN clientes c ON p.id_cliente = c.id
      JOIN plazos pl ON p.id_plazo = pl.id
      JOIN ubicaciones u ON p.id_ubicacion = u.id
      JOIN categorias cat ON p.id_categoria = cat.id
      WHERE p.id_empresa = ? 
        AND p.estado = 'vigente'
        AND p.fecha_vencimiento = CURDATE()
      ORDER BY p.fecha_vencimiento ASC
    `;

    const [prestamos] = await db.execute(query, [id_empresa]);
    res.json(prestamos);
  } catch (error) {
    console.error('Error al obtener préstamos que vencen hoy:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener historial de un cliente
const obtenerHistorialCliente = async (req, res) => {
  try {
    const { id_cliente } = req.params;

    const query = `
      SELECT 
        p.*,
        pl.nombre as plazo_nombre,
        u.nombre as ubicacion_nombre,
        cat.nombre as categoria_nombre,
        DATEDIFF(CURDATE(), p.fecha_vencimiento) as dias_vencido
      FROM prestamos p
      JOIN plazos pl ON p.id_plazo = pl.id
      JOIN ubicaciones u ON p.id_ubicacion = u.id
      JOIN categorias cat ON p.id_categoria = cat.id
      WHERE p.id_cliente = ?
      ORDER BY p.fecha_creacion DESC
    `;

    const [prestamos] = await db.execute(query, [id_cliente]);

    // Calcular estadísticas
    const estadisticas = {
      total: prestamos.length,
      vigentes: prestamos.filter(p => p.estado === 'vigente').length,
      pagados: prestamos.filter(p => p.estado === 'pagado').length,
      perdidos: prestamos.filter(p => p.estado === 'perdido').length,
      vendidos: prestamos.filter(p => p.estado === 'vendido').length,
      vencidos: prestamos.filter(p => p.estado === 'vigente' && p.dias_vencido > 0).length
    };

    res.json({
      prestamos,
      estadisticas
    });
  } catch (error) {
    console.error('Error al obtener historial del cliente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Calcular costos del préstamo
const calcularCostosPrestamo = async (req, res) => {
  try {
    const { id_plazo, precio_articulo } = req.body;

    const [plazos] = await db.execute(
      'SELECT * FROM plazos WHERE id = ?',
      [id_plazo]
    );

    if (plazos.length === 0) {
      return res.status(404).json({ error: 'Plazo no encontrado' });
    }

    const plazo = plazos[0];
    const precio = parseFloat(precio_articulo);
    const costos = calcularValoresBase(precio, plazo);

    res.json({
      prestamo: precio,
      ...costos
    });
  } catch (error) {
    console.error('Error al calcular costos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Crear nuevo préstamo
const crearPrestamo = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const {
      id_empresa, id_cliente, id_plazo, id_ubicacion, id_categoria,
      descripcion_articulo, precio_articulo, foto_articulo,
      observaciones, usuario_creacion
    } = req.body;

    // Obtener datos del plazo
    const [plazos] = await connection.execute(
      'SELECT * FROM plazos WHERE id = ?',
      [id_plazo]
    );

    if (plazos.length === 0) {
      throw new Error('Plazo no encontrado');
    }

    const plazo = plazos[0];
    const precio = parseFloat(precio_articulo);

    // Calcular fechas
    const fechaEmision = new Date();
    const fechaVencimiento = new Date();
    fechaVencimiento.setDate(fechaVencimiento.getDate() + plazo.diasPlazo);

    const fechaComercializacion = new Date();
    fechaComercializacion.setDate(fechaComercializacion.getDate() + plazo.diasComer);

    // Calcular valores usando helper
    const valores = calcularValoresBase(precio, plazo);

    // 1. Crear el producto relacionado
    const [productoResult] = await connection.execute(
      `INSERT INTO productos (id_empresa, id_categoria, id_ubicacion, descripcion, costo, precio)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_empresa, id_categoria, id_ubicacion, descripcion_articulo, precio, valores.avaluo]
    );
    const id_producto = productoResult.insertId;

    // 2. Insertar préstamo
    const valoresInsert = [
      id_empresa, id_cliente, id_plazo, id_ubicacion, id_categoria,
      descripcion_articulo, precio, valores.avaluo, valores.intereses, valores.almacenaje,
      valores.iva, valores.refrendo, valores.total, fechaEmision, fechaVencimiento,
      fechaComercializacion, foto_articulo, observaciones, usuario_creacion, id_producto
    ].map(val => val === undefined ? null : val);

    const [result] = await connection.execute(`
      INSERT INTO prestamos (
        id_empresa, id_cliente, id_plazo, id_ubicacion, id_categoria,
        descripcion_articulo, precio_articulo, avaluo, intereses,
        almacenaje, iva, refrendo, total, fecha_emision,
        fecha_vencimiento, fecha_comercializacion, foto_articulo,
        observaciones, usuario_creacion, id_producto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, valoresInsert);

    // Registrar movimientos de caja usando el nuevo sistema
    await cajaController.procesarMovimientoPrestamo(connection, {
      id_empresa,
      tipo_operacion: 'otorgar',
      monto_prestamo: precio,
      id_prestamo: result.insertId,
      id_cliente,
      folio: result.insertId, // Se actualizará con el folio real después del trigger
      usuario: usuario_creacion
    });

    await connection.commit();

    // Obtener el préstamo creado con toda la información
    const [prestamoCreado] = await connection.execute(`
      SELECT 
        p.*,
        c.nombres, c.apellidoPaterno, c.apellidoMaterno,
        pl.nombre as plazo_nombre,
        u.nombre as ubicacion_nombre,
        cat.nombre as categoria_nombre
      FROM prestamos p
      JOIN clientes c ON p.id_cliente = c.id
      JOIN plazos pl ON p.id_plazo = pl.id
      JOIN ubicaciones u ON p.id_ubicacion = u.id
      JOIN categorias cat ON p.id_categoria = cat.id
      WHERE p.id = ?
    `, [result.insertId]);

    const prestamo = prestamoCreado[0];
    
    // Agregar URLs para generar PDFs
    const responseData = {
      ...prestamo,
      pdf_urls: {
        boleta_preview: `/api/pdf/prestamo/${prestamo.id}/boleta/preview`,
        boleta_download: `/api/pdf/prestamo/${prestamo.id}/boleta/descargar`,
        ticket_preview: `/api/pdf/producto/${prestamo.id_producto}/ticket/preview`,
        ticket_download: `/api/pdf/producto/${prestamo.id_producto}/ticket`
      }
    };

    res.status(201).json(responseData);
  } catch (error) {
    await connection.rollback();
    console.error('Error al crear préstamo:', error);
    res.status(500).json({ error: error.message || 'Error interno del servidor' });
  } finally {
    connection.release();
  }
};

// Realizar pago de préstamo
const pagarPrestamo = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { monto, tipo, observaciones, usuario } = req.body;

    // Obtener préstamo completo con plazo
    const prestamo = await obtenerPrestamoCompleto(connection, id);
    
    if (prestamo.estado !== 'vigente') {
      throw new Error('El préstamo no está vigente');
    }

    // Calcular intereses generados hasta hoy
    const interesesGenerados = calcularInteresesGenerados(prestamo, prestamo);

    if (tipo === 'pago_total') {
      const resultado = await procesarPagoTotal(connection, prestamo, interesesGenerados, {
        id, observaciones, usuario
      });
      
      await connection.commit();
      res.json(resultado);
      return;
    }

    // Pago parcial
    if (monto < interesesGenerados.total) {
      return res.status(400).json({ 
        error: 'Monto insuficiente para pago parcial',
        desglose: {
          montoRecibido: monto,
          pagoMinimo: Math.round(interesesGenerados.total * 100) / 100,
          faltante: Math.round((interesesGenerados.total - monto) * 100) / 100,
          interesesGenerados: Math.round(interesesGenerados.intereses * 100) / 100,
          almacenaje: Math.round(interesesGenerados.almacenaje * 100) / 100,
          iva: Math.round(interesesGenerados.iva * 100) / 100
        },
        mensaje: `El pago mínimo debe ser de $${interesesGenerados.total.toFixed(2)} (intereses generados hasta la fecha). Faltan $${(interesesGenerados.total - monto).toFixed(2)}.`
      });
    }

    const resultado = await procesarPagoParcial(connection, prestamo, interesesGenerados, {
      id, monto, observaciones, usuario
    });

    await connection.commit();
    res.json(resultado);

  } catch (error) {
    await connection.rollback();
    console.error('Error al procesar pago:', error);
    res.status(500).json({ error: error.message || 'Error interno del servidor' });
  } finally {
    connection.release();
  }
};

// Helper para procesar pago total
const procesarPagoTotal = async (connection, prestamo, interesesGenerados, params) => {
  const { id, observaciones, usuario } = params;
  // Convertir a números para evitar problemas de concatenación
  const precioArticuloNum = parseFloat(prestamo.precio_articulo) || 0;
  const interesesNum = parseFloat(interesesGenerados.total) || 0;
  const totalCobrar = precioArticuloNum + interesesNum;

  // Registrar pago
  await connection.execute(`
    INSERT INTO pagos_prestamos (id_prestamo, monto, tipo, observaciones, usuario)
    VALUES (?, ?, 'pago_total', ?, ?)
  `, [id, totalCobrar, observaciones, usuario]);

  // Registrar movimientos de caja usando el nuevo sistema
  await cajaController.procesarMovimientoPrestamo(connection, {
    id_empresa: prestamo.id_empresa,
    tipo_operacion: 'pago_total',
    monto_capital: precioArticuloNum,
    monto_intereses: interesesNum,
    id_prestamo: id,
    id_cliente: prestamo.id_cliente,
    folio: prestamo.folio,
    usuario
  });

  // Cambiar estado a pagado y eliminar producto
  await connection.execute(
    'UPDATE prestamos SET estado = ?, fecha_actualizacion = NOW() WHERE id = ?',
    ['pagado', id]
  );
  
  if (prestamo.id_producto) {
    await connection.execute('DELETE FROM productos WHERE id = ?', [prestamo.id_producto]);
  }

  return {
    message: 'Pago total registrado exitosamente', 
    totalCobrar,
    desglose: {
      capital: prestamo.precio_articulo,
      intereses: interesesGenerados.intereses,
      almacenaje: interesesGenerados.almacenaje,
      iva: interesesGenerados.iva
    }
  };
};

// Helper para procesar pago parcial
const procesarPagoParcial = async (connection, prestamo, interesesGenerados, params) => {
  const { id, monto, observaciones, usuario } = params;
  
  // Calcular distribución del pago
  const pagoIntereses = interesesGenerados.total;
  const pagoCapital = monto - pagoIntereses;
  const nuevoCapital = Math.max(0, prestamo.precio_articulo - pagoCapital);

  // Registrar pago
  await connection.execute(`
    INSERT INTO pagos_prestamos (id_prestamo, monto, tipo, observaciones, usuario)
    VALUES (?, ?, 'pago_parcial', ?, ?)
  `, [id, monto, observaciones, usuario]);

  // Registrar movimientos de caja usando el nuevo sistema
  await cajaController.procesarMovimientoPrestamo(connection, {
    id_empresa: prestamo.id_empresa,
    tipo_operacion: 'pago_parcial',
    monto_capital: pagoCapital,
    monto_intereses: pagoIntereses,
    id_prestamo: id,
    id_cliente: prestamo.id_cliente,
    folio: prestamo.folio,
    usuario
  });

  // Calcular nuevas fechas y valores
  const nuevaFechaEmision = new Date();
  const nuevaFechaVencimiento = new Date();
  nuevaFechaVencimiento.setDate(nuevaFechaVencimiento.getDate() + prestamo.diasPlazo);

  const nuevaFechaComercializacion = new Date();
  nuevaFechaComercializacion.setDate(nuevaFechaComercializacion.getDate() + prestamo.diasComer);

  const nuevosValores = calcularValoresBase(nuevoCapital, prestamo);

  // Actualizar préstamo
  await connection.execute(`
    UPDATE prestamos SET 
      precio_articulo = ?, intereses = ?, almacenaje = ?, iva = ?,
      refrendo = ?, total = ?, fecha_emision = ?, fecha_vencimiento = ?,
      fecha_comercializacion = ?, fecha_actualizacion = NOW() 
    WHERE id = ?
  `, [
    nuevoCapital, nuevosValores.intereses, nuevosValores.almacenaje, nuevosValores.iva,
    nuevosValores.refrendo, nuevosValores.total, nuevaFechaEmision, 
    nuevaFechaVencimiento, nuevaFechaComercializacion, id
  ]);

  return {
    success: true,
    message: 'Pago parcial registrado exitosamente',
    desglose: {
      montoRecibido: Math.round(monto * 100) / 100,
      distribucion: {
        pagoIntereses: Math.round(pagoIntereses * 100) / 100,
        pagoCapital: Math.round(pagoCapital * 100) / 100
      },
      capital: {
        anterior: Math.round(prestamo.precio_articulo * 100) / 100,
        nuevo: Math.round(nuevoCapital * 100) / 100,
        reduccion: Math.round(pagoCapital * 100) / 100
      },
      fechas: {
        anterior: prestamo.fecha_vencimiento,
        nueva: nuevaFechaVencimiento.toISOString().split('T')[0]
      },
      nuevosCalculos: nuevosValores
    }
  };
};

// Refrendar préstamo
const refrendarPrestamo = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { observaciones, usuario } = req.body;

    // Obtener préstamo completo
    const prestamo = await obtenerPrestamoCompleto(connection, id);

    if (prestamo.estado !== 'vigente') {
      throw new Error('El préstamo no está vigente');
    }

    // Calcular nuevas fechas
    const nuevaFechaVencimiento = new Date(prestamo.fecha_vencimiento);
    nuevaFechaVencimiento.setDate(nuevaFechaVencimiento.getDate() + prestamo.diasPlazo);

    const nuevaFechaComercializacion = new Date(prestamo.fecha_comercializacion);
    nuevaFechaComercializacion.setDate(nuevaFechaComercializacion.getDate() + prestamo.diasComer);

    // Actualizar préstamo
    await connection.execute(`
      UPDATE prestamos 
      SET fecha_vencimiento = ?, fecha_comercializacion = ?, 
          veces_refrendado = veces_refrendado + 1,
          fecha_actualizacion = NOW()
      WHERE id = ?
    `, [nuevaFechaVencimiento, nuevaFechaComercializacion, id]);

    // Registrar pago del refrendo
    await connection.execute(`
      INSERT INTO pagos_prestamos (id_prestamo, monto, tipo, observaciones, usuario)
      VALUES (?, ?, 'refrendo', ?, ?)
    `, [id, prestamo.refrendo, observaciones, usuario]);

    // Registrar movimiento en caja usando el sistema integrado
    await cajaController.procesarMovimientoPrestamo(connection, {
      id_empresa: prestamo.id_empresa,
      tipo_operacion: 'refrendo',
      monto_capital: 0, // El refrendo es ingreso directo sin afectar capital prestado
      monto_intereses: parseFloat(prestamo.refrendo) || 0,
      id_prestamo: id,
      id_cliente: prestamo.id_cliente,
      folio: prestamo.folio,
      usuario
    });

    await connection.commit();
    res.json({ message: 'Préstamo refrendado exitosamente' });
  } catch (error) {
    await connection.rollback();
    console.error('Error al refrendar préstamo:', error);
    res.status(500).json({ error: error.message || 'Error interno del servidor' });
  } finally {
    connection.release();
  }
};

// Cambiar estado del préstamo
const cambiarEstadoPrestamo = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, motivo, usuario } = req.body;

    await db.execute(
      'UPDATE prestamos SET estado = ?, fecha_actualizacion = NOW(), usuario_creacion = ? WHERE id = ?',
      [estado, usuario, id]
    );

    res.json({ message: 'Estado actualizado exitosamente' });
  } catch (error) {
    console.error('Error al cambiar estado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener saldo actual de un préstamo
const obtenerSaldoPrestamo = async (req, res) => {
  try {
    const { id } = req.params;
    // Obtener datos del préstamo
    const [prestamos] = await db.execute('SELECT * FROM prestamos WHERE id = ?', [id]);
    if (prestamos.length === 0) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }
    const prestamo = prestamos[0];
    // Sumar pagos realizados (EXCLUYENDO refrendos)
    const [pagos] = await db.execute(
      'SELECT SUM(monto) as pagado FROM pagos_prestamos WHERE id_prestamo = ? AND tipo != ?', 
      [id, 'refrendo']
    );
    const pagado = pagos[0].pagado || 0;
    const saldo_actual = Math.max(0, (prestamo.total || 0) - pagado);
    res.json({
      prestamo,
      pagado,
      saldo_actual
    });
  } catch (error) {
    console.error('Error al obtener saldo del préstamo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Calcular monto exacto para liquidar un préstamo
const calcularLiquidacion = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await db.getConnection();

    // Obtener préstamo completo
    const prestamo = await obtenerPrestamoCompleto(connection, id);
    
    if (prestamo.estado !== 'vigente') {
      connection.release();
      return res.status(400).json({ error: 'El préstamo no está vigente' });
    }

    // Calcular intereses actuales
    const interesesCalculados = calcularInteresesGenerados(prestamo, prestamo);
    const capitalActual = parseFloat(prestamo.precio_articulo) || 0;
    const totalLiquidacion = capitalActual + interesesCalculados.total;

    // Obtener información de pagos previos
    const { totalPagado, numeroPagos } = await obtenerPagosRealizados(connection, id);
    
    connection.release();

    res.json({
      prestamo: capitalActual,
      intereses: Math.round(interesesCalculados.intereses * 100) / 100,
      almacenaje: Math.round(interesesCalculados.almacenaje * 100) / 100,
      iva: Math.round(interesesCalculados.iva * 100) / 100,
      subtotal: Math.round(totalLiquidacion * 100) / 100,
      montoLiquidacion: Math.round(totalLiquidacion * 100) / 100,
      historialPagos: {
        totalPagado: Math.round(totalPagado * 100) / 100,
        numeroPagos,
        nota: "Los pagos parciales ya fueron aplicados al capital del préstamo"
      },
      mensaje: `Para liquidar este préstamo debe pagar $${Math.round(totalLiquidacion * 100) / 100} (capital actual + intereses generados hasta hoy)`
    });
  } catch (error) {
    console.error('Error al calcular liquidación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Helper para obtener desglose completo de deuda
const obtenerDesgloseCompleto = async (connection, id, fecha = null) => {
  const prestamo = await obtenerPrestamoCompleto(connection, id);
  
  if (prestamo.estado !== 'vigente') {
    throw new Error('El préstamo no está vigente');
  }

  const fechaHasta = fecha ? new Date(fecha) : new Date();
  const interesesCalculados = calcularInteresesGenerados(prestamo, prestamo, fechaHasta);

  // Calcular días transcurridos
  const fechaEmision = new Date(prestamo.fecha_emision);
  const diasTranscurridos = Math.floor((fechaHasta - fechaEmision) / (1000 * 60 * 60 * 24));
  const mitadPlazo = Math.floor(prestamo.diasPlazo / 2);

  // Obtener pagos realizados
  const { totalPagado, numeroPagos } = await obtenerPagosRealizados(connection, id);

  // El capital actual ya está reducido por pagos parciales anteriores
  const capitalActual = parseFloat(prestamo.precio_articulo) || 0;
  const totalParaLiquidar = capitalActual + interesesCalculados.total;

  return {
    prestamo: {
      folio: prestamo.folio,
      fechaEmision: prestamo.fecha_emision,
      fechaVencimiento: prestamo.fecha_vencimiento,
      diasTranscurridos,
      diasPlazo: prestamo.diasPlazo,
      mitadPlazo
    },
    desglose: {
      capitalActual: Math.round(capitalActual * 100) / 100,
      interesesGenerados: Math.round(interesesCalculados.intereses * 100) / 100,
      almacenaje: Math.round(interesesCalculados.almacenaje * 100) / 100,
      iva: Math.round(interesesCalculados.iva * 100) / 100,
      totalIntereses: Math.round(interesesCalculados.total * 100) / 100,
      totalParaLiquidar: Math.round(totalParaLiquidar * 100) / 100
    },
    historialPagos: {
      totalPagado: Math.round(totalPagado * 100) / 100,
      numeroPagos,
      nota: "Los pagos parciales ya fueron aplicados al capital del préstamo"
    },
    pagoMinimo: Math.round(interesesCalculados.total * 100) / 100,
    fechaCalculada: fechaHasta.toISOString().split('T')[0],
    interesesCalculados
  };
};

// Obtener desglose de deuda hasta la fecha para pago parcial
const obtenerDesgloseDeuda = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha } = req.query;
    const connection = await db.getConnection();

    const desglose = await obtenerDesgloseCompleto(connection, id, fecha);
    connection.release();

    res.json({
      ...desglose,
      mensaje: `Para realizar un pago parcial, el monto mínimo es de $${desglose.pagoMinimo} (intereses generados hasta la fecha). Para liquidar completamente: $${desglose.desglose.totalParaLiquidar}.`
    });
  } catch (error) {
    console.error('Error al obtener desglose de deuda:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Calcular intereses generados hasta la fecha
const calcularInteresesHastaFecha = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha } = req.query;
    const connection = await db.getConnection();

    const desglose = await obtenerDesgloseCompleto(connection, id, fecha);
    connection.release();

    res.json({
      capitalActual: desglose.desglose.capitalActual,
      interesesGenerados: desglose.desglose.interesesGenerados,
      almacenaje: desglose.desglose.almacenaje,
      iva: desglose.desglose.iva,
      totalIntereses: desglose.desglose.totalIntereses,
      totalPagado: desglose.historialPagos.totalPagado,
      pagoMinimo: desglose.pagoMinimo,
      totalParaLiquidar: desglose.desglose.totalParaLiquidar,
      fechaCalculada: desglose.fechaCalculada,
      fechaEmision: desglose.prestamo.fechaEmision,
      fechaVencimiento: desglose.prestamo.fechaVencimiento
    });
  } catch (error) {
    console.error('Error al calcular intereses hasta fecha:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ===================== ESTADÍSTICAS PARA DASHBOARD =====================

// Obtener estadísticas de categorías más empeñadas
const obtenerEstadisticasCategorias = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const [categorias] = await db.execute(`
      SELECT 
        c.nombre as categoria,
        COUNT(p.id) as total_prestamos,
        SUM(CASE WHEN p.estado = 'vigente' THEN 1 ELSE 0 END) as prestamos_activos,
        AVG(p.avaluo) as promedio_avaluo
      FROM prestamos p
      JOIN categorias c ON p.id_categoria = c.id
      WHERE p.id_empresa = ?
      GROUP BY c.id, c.nombre
      ORDER BY total_prestamos DESC
      LIMIT 10
    `, [id_empresa]);

    res.json(categorias);
  } catch (error) {
    console.error('Error al obtener estadísticas de categorías:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Obtener resumen financiero
const obtenerResumenFinanciero = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    // Obtener información financiera general
    const [resumenGeneral] = await db.execute(`
      SELECT 
        COUNT(CASE WHEN estado = 'vigente' THEN 1 END) as prestamos_activos,
        COUNT(CASE WHEN estado = 'pagado' THEN 1 END) as prestamos_pagados,
        SUM(CASE WHEN estado = 'vigente' THEN avaluo ELSE 0 END) as capital_activo,
        SUM(CASE WHEN estado = 'pagado' THEN avaluo ELSE 0 END) as capital_recuperado
      FROM prestamos 
      WHERE id_empresa = ?
    `, [id_empresa]);

    // Obtener ingresos del mes actual
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const [ingresosMes] = await db.execute(`
      SELECT 
        COALESCE(SUM(intereses), 0) as ingresos_intereses,
        COALESCE(SUM(almacenaje), 0) as ingresos_almacenaje,
        COALESCE(SUM(iva), 0) as ingresos_iva,
        COUNT(*) as prestamos_pagados_mes
      FROM prestamos 
      WHERE id_empresa = ? 
        AND estado = 'pagado' 
        AND DATE(fecha_actualizacion) >= ?
    `, [id_empresa, inicioMes.toISOString().split('T')[0]]);

    // Obtener préstamos próximos a vencer (próximos 7 días)
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + 7);

    const [proximosVencer] = await db.execute(`
      SELECT COUNT(*) as proximos_vencer
      FROM prestamos 
      WHERE id_empresa = ? 
        AND estado = 'vigente' 
        AND fecha_vencimiento <= ?
    `, [id_empresa, fechaLimite.toISOString().split('T')[0]]);

    const resumen = {
      ...resumenGeneral[0],
      ingresos_mes: {
        ...ingresosMes[0],
        total_ingresos: (ingresosMes[0].ingresos_intereses + ingresosMes[0].ingresos_almacenaje + ingresosMes[0].ingresos_iva)
      },
      proximos_vencer: proximosVencer[0].proximos_vencer
    };

    res.json(resumen);
  } catch (error) {
    console.error('Error al obtener resumen financiero:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  obtenerPrestamos,
  obtenerPrestamosVencenHoy,
  obtenerHistorialCliente,
  calcularCostosPrestamo,
  crearPrestamo,
  pagarPrestamo,
  refrendarPrestamo,
  cambiarEstadoPrestamo,
  obtenerSaldoPrestamo,
  calcularLiquidacion,
  calcularInteresesHastaFecha,
  obtenerDesgloseDeuda,
  obtenerEstadisticasCategorias,
  obtenerResumenFinanciero
};
