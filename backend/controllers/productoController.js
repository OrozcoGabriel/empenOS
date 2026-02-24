const db = require('../db');
const { generarPDFTicketProducto } = require('./pdfController');

// Obtener productos por empresa (con nombres de categoría y ubicación)
exports.getProductosByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT p.*, 
        c.nombre AS categoria_nombre, 
        u.nombre AS ubicacion_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.id_categoria = c.id
      LEFT JOIN ubicaciones u ON p.id_ubicacion = u.id
      WHERE p.id_empresa = ?
      ORDER BY p.id DESC`,
      [id_empresa]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error });
  }
};

// Crear producto
exports.createProducto = async (req, res) => {
  const { folio, descripcion, id_categoria, id_ubicacion, costo, precio, id_empresa } = req.body;
  if (!descripcion || !id_categoria || !id_ubicacion || !id_empresa) {
    return res.status(400).json({ mensaje: 'Faltan campos obligatorios' });
  }
  try {
    // Insertar el producto y obtener su ID
    const [result] = await db.query(
      `INSERT INTO productos (folio, descripcion, id_categoria, id_ubicacion, costo, precio, id_empresa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [folio, descripcion, id_categoria, id_ubicacion, costo, precio, id_empresa]
    );
    
    const productoId = result.insertId;
    
    // Generar ticket automáticamente
    try {
      const { pdfBytes, nombre } = await generarPDFTicketProducto(productoId);
      
      // Responder con éxito y información del ticket
      res.status(201).json({ 
        mensaje: 'Producto creado correctamente',
        producto_id: productoId,
        ticket_generado: true,
        ticket_url: `/api/pdf/producto/${productoId}/ticket`
      });
    } catch (pdfError) {
      console.error('Error al generar ticket:', pdfError);
      // El producto se creó correctamente, pero falló la generación del ticket
      res.status(201).json({ 
        mensaje: 'Producto creado correctamente, pero hubo un error al generar el ticket',
        producto_id: productoId,
        ticket_generado: false,
        error_ticket: pdfError.message
      });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear producto', error });
  }
};

// Generar ticket para un producto existente
exports.generarTicketProducto = async (req, res) => {
  const { id } = req.params;
  try {
    const { pdfBytes, nombre } = await generarPDFTicketProducto(id);
    
    // Configurar headers para descarga
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    res.setHeader('Content-Length', pdfBytes.length);

    // Enviar el PDF
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('Error al generar ticket:', error);
    if (error.message === 'Producto no encontrado') {
      return res.status(404).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al generar ticket', error: error.message });
  }
};

// Obtener información del producto de un préstamo
exports.getProductoByPrestamo = async (req, res) => {
  const { id_prestamo } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT prod.*, 
        c.nombre AS categoria_nombre, 
        u.nombre AS ubicacion_nombre,
        e.nombre AS empresa_nombre,
        pres.folio AS prestamo_folio
      FROM prestamos pres
      JOIN productos prod ON pres.id_producto = prod.id
      LEFT JOIN categorias c ON prod.id_categoria = c.id
      LEFT JOIN ubicaciones u ON prod.id_ubicacion = u.id
      LEFT JOIN empresas e ON prod.id_empresa = e.id
      WHERE pres.id = ?`,
      [id_prestamo]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Producto del préstamo no encontrado' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener producto del préstamo', error });
  }
};