const db = require('../db');

// Obtener todos los plazos de una empresa
exports.getPlazosByEmpresa = async (req, res) => {
  const { id_empresa } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM plazos WHERE id_empresa = ? ORDER BY id DESC', [id_empresa]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener plazos', error });
  }
};

// Crear un plazo
exports.createPlazo = async (req, res) => {
  const {
    id_empresa, nombre, iva, interes, diasPlazo, diasComer, valorComercial,
    almacenamientoPorc, almacenamiento$, almacenamientoIva,
    moraPorc, mora$, cat, cmt, cdt, tia
  } = req.body;
  try {
    await db.query(
      `INSERT INTO plazos (
        id_empresa, nombre, iva, interes, diasPlazo, diasComer, valorComercial,
        almacenamientoPorc, almacenamiento$, almacenamientoIva,
        moraPorc, mora$, cat, cmt, cdt, tia
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_empresa, nombre, iva, interes, diasPlazo, diasComer, valorComercial,
        almacenamientoPorc, almacenamiento$, almacenamientoIva,
        moraPorc, mora$, cat, cmt, cdt, tia
      ]
    );
    res.status(201).json({ mensaje: 'Plazo creado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear plazo', error });
  }
};

// Actualizar un plazo
exports.updatePlazo = async (req, res) => {
  const { id } = req.params;
  const {
    nombre, iva, interes, diasPlazo, diasComer, valorComercial,
    almacenamientoPorc, almacenamiento$, almacenamientoIva,
    moraPorc, mora$, cat, cmt, cdt, tia
  } = req.body;
  try {
    await db.query(
      `UPDATE plazos SET
        nombre=?, iva=?, interes=?, diasPlazo=?, diasComer=?, valorComercial=?,
        almacenamientoPorc=?, almacenamiento$=?, almacenamientoIva=?,
        moraPorc=?, mora$=?, cat=?, cmt=?, cdt=?, tia=?
      WHERE id=?`,
      [
        nombre, iva, interes, diasPlazo, diasComer, valorComercial,
        almacenamientoPorc, almacenamiento$, almacenamientoIva,
        moraPorc, mora$, cat, cmt, cdt, tia, id
      ]
    );
    res.json({ mensaje: 'Plazo actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar plazo', error });
  }
};

// Eliminar un plazo
exports.deletePlazo = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM plazos WHERE id = ?', [id]);
    res.json({ mensaje: 'Plazo eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar plazo', error });
  }
};