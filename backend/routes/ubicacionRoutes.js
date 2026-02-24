const express = require('express');
const router = express.Router();
const ubicacionController = require('../controllers/ubicacionController');


router.get('/empresa/:id_empresa', ubicacionController.getUbicacionesByEmpresa);
router.post('/', ubicacionController.createUbicacion);
router.put('/:id', ubicacionController.updateUbicacion);   // Editar ubicación
router.delete('/:id', ubicacionController.deleteUbicacion); // Eliminar ubicación

module.exports = router;