const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth');
const empresaRoutes = require('./routes/empresaRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const ubicacionRoutes = require('./routes/ubicacionRoutes');
const productoRoutes = require('./routes/productoRoutes');
const plazoRoutes = require('./routes/plazoRoutes');
const cajaRoutes = require('./routes/cajaRoutes');
const prestamoRoutes = require('./routes/prestamoRoutes');
const pdfRoutes = require('./routes/pdfRoutes');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://c8gg67dq-3000.usw3.devtunnels.ms',
    'https://c8gg67dq-4000.usw3.devtunnels.ms'
  ],
  credentials: true
}));
app.use(express.json());

app.get('/ping', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.send('DB Connected!');
  } catch (err) {
    res.status(500).send('DB Connection Error');
  }
});

app.use('/api', authRoutes);
app.use('/api/empresas', empresaRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/ubicaciones', ubicacionRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/plazos', plazoRoutes);
app.use('/api/caja', cajaRoutes);
app.use('/api/prestamos', prestamoRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});