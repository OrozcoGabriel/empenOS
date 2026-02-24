const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');

router.get('/empresa/:id_empresa', categoriaController.getCategoriasByEmpresa);
router.post('/', categoriaController.createCategoria);
router.put('/:id', categoriaController.updateCategoria);   // Editar categoría
router.delete('/:id', categoriaController.deleteCategoria); // Eliminar categoría

module.exports = router;