const db = require('../db');

exports.getEmpresasByUsuario = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM empresas WHERE id_usuario = ? ORDER BY id', [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener empresas' });
  }
};

exports.createEmpresa = async (req, res) => {
  const {
    id_usuario, nombre, domicilio, ciudad, estado, cp, rfc, url, consultarEdoCta,
    telefonos, correoContacto, correoReclamacion, aux1, aux2, aux3,
    cuenta, banco, contratoFecha, contratoNumero,
    horarioLVDesdeDia, horarioLVHastaDia, horarioLVDesdeHora, horarioLVHastaHora,
    horarioSDDesdeDia, horarioSDHastaDia, horarioSDDesdeHora, horarioSDHastaHora
  } = req.body;

  // Si hay archivo logo, usa su nombre, si no null
  const logo = req.file ? req.file.filename : null;

  try {
    await db.query(
      `INSERT INTO empresas (
        id_usuario, nombre, domicilio, ciudad, estado, cp, rfc, url, consultarEdoCta,
        telefonos, correoContacto, correoReclamacion, aux1, aux2, aux3,
        cuenta, banco, contratoFecha, contratoNumero,
        horarioLVDesdeDia, horarioLVHastaDia, horarioLVDesdeHora, horarioLVHastaHora,
        horarioSDDesdeDia, horarioSDHastaDia, horarioSDDesdeHora, horarioSDHastaHora,
        logo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`,
      [
        id_usuario, nombre, domicilio, ciudad, estado, cp, rfc, url, consultarEdoCta,
        telefonos, correoContacto, correoReclamacion, aux1, aux2, aux3,
        cuenta, banco, contratoFecha, contratoNumero,
        horarioLVDesdeDia, horarioLVHastaDia, horarioLVDesdeHora, horarioLVHastaHora,
        horarioSDDesdeDia, horarioSDHastaDia, horarioSDDesdeHora, horarioSDHastaHora,
        logo
      ]
    );
    res.status(201).json({ mensaje: 'Empresa creada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear empresa', error });
  }
};

exports.updateEmpresa = async (req, res) => {
  const { id } = req.params;
  const {
    nombre, domicilio, ciudad, estado, cp, rfc, url, consultarEdoCta,
    telefonos, correoContacto, correoReclamacion, aux1, aux2, aux3,
    cuenta, banco, contratoFecha, contratoNumero,
    horarioLVDesdeDia, horarioLVHastaDia, horarioLVDesdeHora, horarioLVHastaHora,
    horarioSDDesdeDia, horarioSDHastaDia, horarioSDDesdeHora, horarioSDHastaHora
  } = req.body;

  // Si hay archivo logo, usa su nombre, si no deja el anterior
  const logo = req.file ? req.file.filename : null;

  try {
    let query = `UPDATE empresas SET
      nombre=?, domicilio=?, ciudad=?, estado=?, cp=?, rfc=?, url=?, consultarEdoCta=?,
      telefonos=?, correoContacto=?, correoReclamacion=?, aux1=?, aux2=?, aux3=?,
      cuenta=?, banco=?, contratoFecha=?, contratoNumero=?,
      horarioLVDesdeDia=?, horarioLVHastaDia=?, horarioLVDesdeHora=?, horarioLVHastaHora=?,
      horarioSDDesdeDia=?, horarioSDHastaDia=?, horarioSDDesdeHora=?, horarioSDHastaHora=?`;

    let params = [
      nombre, domicilio, ciudad, estado, cp, rfc, url, consultarEdoCta,
      telefonos, correoContacto, correoReclamacion, aux1, aux2, aux3,
      cuenta, banco, contratoFecha, contratoNumero,
      horarioLVDesdeDia, horarioLVHastaDia, horarioLVDesdeHora, horarioLVHastaHora,
      horarioSDDesdeDia, horarioSDHastaDia, horarioSDDesdeHora, horarioSDHastaHora
    ];

    if (logo) {
      query += `, logo=?`;
      params.push(logo);
    }

    query += ` WHERE id=?`;
    params.push(id);


    await db.query(query, params);
    res.json({ mensaje: 'Empresa actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar empresa', error: error.message });
  }
};