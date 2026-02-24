const db = require('../db');

exports.getCategoriasByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM categorias WHERE id_empresa = ?',
      [id_empresa]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener categorías', error });
  }
};

exports.createCategoria = async (req, res) => {
  const { nombre, id_empresa, id } = req.body;
  if (!nombre || !id_empresa) {
    return res.status(400).json({ mensaje: 'Nombre y id son requeridos' });
  }
  try {
    await db.query(
      'INSERT INTO categorias (nombre, id_empresa) VALUES (?, ?)',
      [nombre, id_empresa, id]
    );
    res.status(201).json({ mensaje: 'Categoría creada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear categoría', error });
  }
};

exports.updateCategoria = async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).json({ mensaje: 'El nombre es requerido' });
  }
  try {
    await db.query('UPDATE categorias SET nombre = ? WHERE id = ?', [
      nombre,
      id,
    ]);
    res.json({ mensaje: 'Categoría actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar categoría', error });
  }
};

exports.deleteCategoria = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM categorias WHERE id = ?', [id]);
    res.json({ mensaje: 'Categoría eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar categoría', error });
  }
};