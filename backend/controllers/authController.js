const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { usuario, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario]);
    if (rows.length === 0) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }
    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }
    const token = jwt.sign(
      { id: user.id, usuario: user.usuario },
      process.env.JWT_SECRET || 'secreto',
      { expiresIn: '8h' }
    );
    res.json({
      token,
      usuario: {
        id: user.id,
        usuario: user.usuario,
        nombre: user.nombre,
        rol: user.rol
      }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

exports.register = async (req, res) => {
  const { usuario, password, nombre, rol } = req.body;
  if (!usuario || !password || !nombre || !rol) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
  }
  try {
    // Verifica si el usuario ya existe
    const [rows] = await db.query('SELECT id FROM usuarios WHERE usuario = ?', [usuario]);
    if (rows.length > 0) {
      return res.status(409).json({ mensaje: 'El usuario ya existe' });
    }
    // Hashea la contraseña
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO usuarios (usuario, password, nombre, rol) VALUES (?, ?, ?, ?)',
      [usuario, hash, nombre, rol]
    );
    res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};