const express = require('express');
const router = express.Router();
const cajaController = require('../controllers/cajaController');

// ===== RUTAS DE CUENTAS =====
router.get('/cuentas/empresa/:id_empresa', cajaController.getCuentasByEmpresa);
router.post('/cuentas', cajaController.createCuenta);
router.put('/cuentas/:id', cajaController.updateCuenta);

// ===== RUTAS DE MOVIMIENTOS =====
router.get('/movimientos/empresa/:id_empresa', cajaController.getMovimientosByEmpresa);
router.post('/movimientos', cajaController.createMovimiento);

// ===== TRANSFERENCIAS ENTRE CUENTAS =====
router.post('/transferencias', cajaController.createTransferencia);

// ===== RESUMEN DE CAJA =====
router.get('/resumen/empresa/:id_empresa', cajaController.getResumenCaja);

module.exports = router;
