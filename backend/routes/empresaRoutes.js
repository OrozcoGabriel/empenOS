const express = require('express');
const router = express.Router();
const empresaController = require('../controllers/empresaController');
const multer = require('multer');
const path = require('path');

// Configuración de Multer para logo
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/empresa'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

router.get('/usuario/:id', empresaController.getEmpresasByUsuario);
router.post('/', upload.single('logo'), empresaController.createEmpresa);
router.put('/:id', upload.single('logo'), empresaController.updateEmpresa);

module.exports = router;