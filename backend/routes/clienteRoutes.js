const express = require('express');
const router = express.Router();
const { agregarCliente, obtenerClientes, eliminarCliente, actualizarCliente, eliminarArchivoCliente, obtenerEstadisticasPublicidad } = require('../controllers/clienteController');
const multer = require('multer');
const path = require('path');

// Configuración de Multer para guardar archivos en /uploads/clientes
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/clientes'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Ruta para agregar cliente con archivos
router.post(
  '/',
  upload.fields([
    { name: 'identificacion', maxCount: 2 }, // Permite hasta 2 archivos
    { name: 'comprobante', maxCount: 2 }     // Permite hasta 2 archivos
  ]),
  agregarCliente
);

// Ruta para obtener clientes por empresa
router.get('/empresa/:id_empresa', obtenerClientes);

// Ruta para eliminar cliente
router.delete('/:id', eliminarCliente);

// Ruta para actualizar cliente
router.put(
  '/:id',
  upload.fields([
    { name: 'identificacion', maxCount: 2 },
    { name: 'comprobante', maxCount: 2 }
  ]),
  actualizarCliente
);

// Eliminar archivo de cliente (identificacion o comprobante)
router.delete('/:id/archivo', eliminarArchivoCliente);

// Ruta para estadísticas de publicidad
router.get('/empresa/:id_empresa/estadisticas/publicidad', obtenerEstadisticasPublicidad);

module.exports = router;