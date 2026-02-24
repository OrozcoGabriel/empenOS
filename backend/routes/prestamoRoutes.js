const express = require('express');
const router = express.Router();
const prestamoController = require('../controllers/prestamoController');

// Rutas para préstamos
router.get('/:id_empresa', prestamoController.obtenerPrestamos);
router.get('/:id_empresa/vencen-hoy', prestamoController.obtenerPrestamosVencenHoy);
router.get('/cliente/:id_cliente/historial', prestamoController.obtenerHistorialCliente);
router.post('/calcular-costos', prestamoController.calcularCostosPrestamo);
router.post('/', prestamoController.crearPrestamo);
router.post('/:id/pagar', prestamoController.pagarPrestamo);
router.post('/:id/refrendar', prestamoController.refrendarPrestamo);
router.put('/:id/estado', prestamoController.cambiarEstadoPrestamo);
router.get('/:id/saldo', prestamoController.obtenerSaldoPrestamo);
router.get('/:id/liquidacion', prestamoController.calcularLiquidacion);
router.get('/:id/intereses-fecha', prestamoController.calcularInteresesHastaFecha);
router.get('/:id/desglose-deuda', prestamoController.obtenerDesgloseDeuda);

// Rutas para estadísticas del dashboard
router.get('/:id_empresa/estadisticas/categorias', prestamoController.obtenerEstadisticasCategorias);
router.get('/:id_empresa/estadisticas/resumen-financiero', prestamoController.obtenerResumenFinanciero);

module.exports = router;
