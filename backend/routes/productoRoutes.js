const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');

router.get('/empresa/:id_empresa', productoController.getProductosByEmpresa);
router.post('/', productoController.createProducto);
router.get('/:id/ticket', productoController.generarTicketProducto);
router.get('/prestamo/:id_prestamo', productoController.getProductoByPrestamo);

module.exports = router;