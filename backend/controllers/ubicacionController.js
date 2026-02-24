const db = require('../db');

exports.getUbicacionesByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM ubicaciones WHERE id_empresa = ? ORDER BY id ASC',
      [id_empresa]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener ubicaciones', error });
  }
};

exports.createUbicacion = async (req, res) => {
  const { nombre, descripcion, id_empresa, id } = req.body;
  if (!nombre || !id_empresa) {
    return res.status(400).json({ mensaje: 'Nombre y id_empresa son requeridos' });
  }
  try {
    await db.query(
        'INSERT INTO ubicaciones (nombre, descripcion, id_empresa) VALUES (?, ?, ?)',
        [nombre, descripcion, id_empresa]
      );
    res.status(201).json({ mensaje: 'Ubicación creada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear ubicación', error });
  }
};

exports.updateUbicacion = async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).json({ mensaje: 'El nombre es requerido' });
  }
  try {
    await db.query(
      'UPDATE ubicaciones SET nombre = ? WHERE id = ?',
      [nombre, id]
    );
    res.json({ mensaje: 'Ubicación actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar ubicación', error });
  }
};

exports.deleteUbicacion = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM ubicaciones WHERE id = ?', [id]);
    res.json({ mensaje: 'Ubicación eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar ubicación', error });
  }
};