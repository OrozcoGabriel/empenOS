const express = require('express');
const router = express.Router();
const plazoController = require('../controllers/plazoController');

// Obtener todos los plazos de una empresa
router.get('/:id_empresa', plazoController.getPlazosByEmpresa);

// Crear un plazo
router.post('/', plazoController.createPlazo);

// Actualizar un plazo
router.put('/:id', plazoController.updatePlazo);

// Eliminar un plazo
router.delete('/:id', plazoController.deletePlazo);

module.exports = router;