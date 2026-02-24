const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');

// Ruta para obtener información básica del préstamo antes de generar PDF
router.get('/prestamo/:id_prestamo/info', pdfController.obtenerInfoPrestamo);

// Ruta para generar y descargar boleta PDF de un préstamo
router.get('/prestamo/:id_prestamo/boleta/descargar', pdfController.generarBoletaPrestamo);

// Ruta para previsualizar boleta PDF de un préstamo (mostrar en navegador)
router.get('/prestamo/:id_prestamo/boleta/preview', pdfController.previsualizarBoletaPrestamo);

// Ruta para generar ticket de producto
router.get('/producto/:id_producto/ticket', pdfController.generarTicketProducto);

// Ruta para previsualizar ticket de producto
router.get('/producto/:id_producto/ticket/preview', pdfController.previsualizarTicketProducto);

module.exports = router;
