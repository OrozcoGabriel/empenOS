import fs from 'fs';
import path, { dirname } from 'path';
import db from '../db.js';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const agregarCliente = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const {
      id_empresa, nombres, apellidoPaterno, apellidoMaterno, calle, numero, colonia,cp,
      correo, telPrincipal, telSecundario, ciudad,
      estado, adicional, domicilioAdicional1, domicilioAdicional2,
      adicional2, notas, publicidad
    } = req.body;

    // 1. Inserta el cliente SIN archivos
    const [result] = await connection.query(
      `INSERT INTO clientes (
        id_empresa, nombres, apellidoPaterno, apellidoMaterno, calle, numero, colonia,cp,
        correo, telPrincipal, telSecundario, ciudad,
        estado, adicional, domicilioAdicional1, domicilioAdicional2,
        adicional2, notas, publicidad
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_empresa, nombres, apellidoPaterno, apellidoMaterno, calle, numero, colonia,cp,
        correo, telPrincipal, telSecundario, ciudad,
        estado, adicional, domicilioAdicional1, domicilioAdicional2,
        adicional2, notas, publicidad
      ]
    );
    const id_cliente = result.insertId;
    const uploadsDir = path.join(__dirname, '../uploads/clientes');

    // Guardar múltiples archivos de identificación
    let identificaciones = [];
    if (req.files?.identificacion) {
      req.files.identificacion.forEach((file, idx) => {
        const ext = path.extname(file.originalname);
        const newName = `INE_${id_cliente}_${idx + 1}${ext}`;
        fs.renameSync(file.path, path.join(uploadsDir, newName));
        identificaciones.push(newName);
      });
    }

    // Guardar múltiples archivos de comprobante
    let comprobantes = [];
    if (req.files?.comprobante) {
      req.files.comprobante.forEach((file, idx) => {
        const ext = path.extname(file.originalname);
        const newName = `DOM_${id_cliente}_${idx + 1}${ext}`;
        fs.renameSync(file.path, path.join(uploadsDir, newName));
        comprobantes.push(newName);
      });
    }

    // Guarda los nombres de archivos como JSON en la base de datos
    await connection.query(
      `UPDATE clientes SET identificacion=?, comprobante=? WHERE id=?`,
      [JSON.stringify(identificaciones), JSON.stringify(comprobantes), id_cliente]
    );

    res.status(201).json({ ok: true, message: 'Cliente agregado correctamente' });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  } finally {
    connection.release();
  }
};

export const obtenerClientes = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { id_empresa } = req.params;
    const [clientes] = await connection.query(
      'SELECT * FROM clientes WHERE id_empresa = ? ORDER BY id DESC',
      [id_empresa]
    );
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
};

export const eliminarCliente = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { id } = req.params;

    // 1. Busca los nombres de los archivos para borrarlos después
    const [rows] = await connection.query(
      'SELECT identificacion, comprobante FROM clientes WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });
    }
    const { identificacion, comprobante } = rows[0];

    // 2. Elimina el cliente de la base de datos
    await connection.query('DELETE FROM clientes WHERE id = ?', [id]);

    // 3. Elimina los archivos si existen (soporta arrays y strings)
    const uploadsDir = path.join(__dirname, '../uploads/clientes');
    // Eliminar identificaciones
    if (identificacion) {
      let archivos = [];
      try {
        archivos = JSON.parse(identificacion);
        if (!Array.isArray(archivos)) archivos = [identificacion];
      } catch {
        archivos = [identificacion];
      }
      archivos.forEach(file => {
        const filePath = path.join(uploadsDir, file);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }
    // Eliminar comprobantes
    if (comprobante) {
      let archivos = [];
      try {
        archivos = JSON.parse(comprobante);
        if (!Array.isArray(archivos)) archivos = [comprobante];
      } catch {
        archivos = [comprobante];
      }
      archivos.forEach(file => {
        const filePath = path.join(uploadsDir, file);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }

    res.json({ ok: true, message: 'Cliente eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  } finally {
    connection.release();
  }
};

export const actualizarCliente = async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { id } = req.params;
    const campos = req.body;
    const uploadsDir = path.join(__dirname, '../uploads/clientes');

    // 1. Obtener los archivos actuales de la base de datos
    const [rows] = await connection.query(
      'SELECT identificacion, comprobante FROM clientes WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });
    }
    let identificaciones = [];
    let comprobantes = [];
    if (rows[0].identificacion) {
      identificaciones = JSON.parse(rows[0].identificacion);
    }
    if (rows[0].comprobante) {
      comprobantes = JSON.parse(rows[0].comprobante);
    }

    // 2. Agregar nuevos archivos de identificación
    if (req.files?.identificacion) {
      req.files.identificacion.forEach((file, idx) => {
        const ext = path.extname(file.originalname);
        const newName = `INE_${id}_${identificaciones.length + idx + 1}${ext}`;
        fs.renameSync(file.path, path.join(uploadsDir, newName));
        identificaciones.push(newName);
      });
    }

    // 3. Agregar nuevos archivos de comprobante
    if (req.files?.comprobante) {
      req.files.comprobante.forEach((file, idx) => {
        const ext = path.extname(file.originalname);
        const newName = `DOM_${id}_${comprobantes.length + idx + 1}${ext}`;
        fs.renameSync(file.path, path.join(uploadsDir, newName));
        comprobantes.push(newName);
      });
    }

    // Si el frontend permite eliminar archivos, aquí deberías filtrar los que se eliminaron

    await connection.query(
      `UPDATE clientes SET
        nombres=?,
        apellidoPaterno=?,
        apellidoMaterno=?,
        calle=?,
        numero=?,
        colonia=?,
        cp=?,
        correo=?,
        telPrincipal=?,
        telSecundario=?,
        ciudad=?,
        estado=?,
        adicional=?,
        domicilioAdicional1=?,
        domicilioAdicional2=?,
        adicional2=?,
        notas=?,
        publicidad=?,
        identificacion=?,
        comprobante=?
      WHERE id=?`,
      [
        campos.nombres,
        campos.apellidoPaterno,
        campos.apellidoMaterno,
        campos.calle,
        campos.numero,
        campos.colonia,
        campos.cp,
        campos.correo,
        campos.telPrincipal,
        campos.telSecundario,
        campos.ciudad,
        campos.estado,
        campos.adicional,
        campos.domicilioAdicional1,
        campos.domicilioAdicional2,
        campos.adicional2,
        campos.notas,
        campos.publicidad,
        JSON.stringify(identificaciones),
        JSON.stringify(comprobantes),
        id
      ]
    );
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  } finally {
    connection.release();
  }
};

export const eliminarArchivoCliente = async (req, res) => {
  const connection = await db.getConnection();
  const { id } = req.params;
  const { tipo, nombreArchivo } = req.body;

  if (!["identificacion", "comprobante"].includes(tipo)) {
    return res.status(400).json({ ok: false, error: "Tipo inválido" });
  }

  try {
    // 1. Obtener archivos actuales
    const [rows] = await connection.query(
      `SELECT ${tipo} FROM clientes WHERE id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Cliente no encontrado" });
    }
    let archivos = [];
    if (rows[0][tipo]) {
      archivos = JSON.parse(rows[0][tipo]);
    }
    // 2. Filtrar el archivo a eliminar
    const nuevosArchivos = archivos.filter(f => f !== nombreArchivo);

    // 3. Actualizar base de datos
    await connection.query(
      `UPDATE clientes SET ${tipo} = ? WHERE id = ?`,
      [JSON.stringify(nuevosArchivos), id]
    );

    // 4. Eliminar archivo físico
    const uploadsDir = path.join(__dirname, '../uploads/clientes');
    const filePath = path.join(uploadsDir, nombreArchivo);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  } finally {
    connection.release();
  }
};

// Obtener estadísticas de publicidad
export const obtenerEstadisticasPublicidad = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const [publicidad] = await db.execute(`
      SELECT 
        CASE 
          WHEN publicidad IS NULL OR publicidad = '' THEN 'No especificado'
          ELSE publicidad
        END as fuente_publicidad,
        COUNT(*) as total_clientes,
        COUNT(DISTINCT p.id) as clientes_con_prestamos
      FROM clientes c
      LEFT JOIN prestamos p ON c.id = p.id_cliente
      WHERE c.id_empresa = ?
      GROUP BY 
        CASE 
          WHEN publicidad IS NULL OR publicidad = '' THEN 'No especificado'
          ELSE publicidad
        END
      ORDER BY total_clientes DESC
    `, [id_empresa]);

    res.json(publicidad);
  } catch (error) {
    console.error('Error al obtener estadísticas de publicidad:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};