import React, { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./Categorias.css";

const Ubicaciones = ({ empresa }) => {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [id, setId] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [agregando, setAgregando] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editNombre, setEditNombre] = useState("");
  const [busqueda, setBusqueda] = useState(""); // <-- Nuevo estado

  useEffect(() => {
    const fetchUbicaciones = async () => {
      setLoading(true);
      try {
        const res = await fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresa.id}`));
        const data = await res.json();
        setUbicaciones(data);
      } catch {
        setUbicaciones([]);
      }
      setLoading(false);
    };
    if (empresa?.id) fetchUbicaciones();
  }, [empresa]);

  const handleAgregar = async (e) => {
    e.preventDefault();
    setAgregando(true);
    try {
      await fetch(buildApiUrl('/api/ubicaciones'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          descripcion,
          id_empresa: empresa.id,
          id,
        }),
      });
      setNombre("");
      setDescripcion("");
      setShowForm(false);
      // Recargar ubicaciones
      const res = await fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresa.id}`));
      const data = await res.json();
      setUbicaciones(data);
    } catch { }
    setAgregando(false);
  };

  const handleEdit = (ubi) => {
    setEditId(ubi.id);
    setEditNombre(ubi.nombre);
  };

  const handleSave = async (ubi) => {
    await fetch(buildApiUrl(`/api/ubicaciones/${ubi.id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: editNombre }),
    });
    // Recargar ubicaciones
    const res = await fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresa.id}`));
    const data = await res.json();
    setUbicaciones(data);
    setEditId(null);
  };

  const handleDelete = async (ubi) => {
    if (window.confirm(`¿Seguro que deseas eliminar la ubicación ${ubi.nombre}?`)) {
      await fetch(buildApiUrl(`/api/ubicaciones/${ubi.id}`), {
        method: "DELETE",
      });
      // Recargar ubicaciones
      const res = await fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresa.id}`));
      const data = await res.json();
      setUbicaciones(data);
    }

  };

  // Filtrado de ubicaciones según la búsqueda
  const ubicacionesFiltradas = ubicaciones.filter((ubi) =>
    `${ubi.nombre} ${ubi.descripcion ?? ""} ${ubi.id}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  if (loading) return <div className="alert alert-info my-4">Cargando ubicaciones...</div>;
  if (ubicaciones.length === 0 && !showForm)
    return (
      <div className="alert alert-warning text-center my-4">
        <div>No hay ubicaciones registradas.</div>
        <button className="btn btn-success mt-3" onClick={() => setShowForm(true)}>
          <i className="bi bi-plus-lg me-2"></i>
          Agregar ubicación
        </button>
      </div>
    );

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">
          <i className="bi bi-geo-alt me-2"></i>
          Ubicaciones
        </h2>
        <button className={`btn btn-${showForm ? 'secondary' : 'success'}`} onClick={() => setShowForm(!showForm)}>
          <i className="bi bi-plus-lg me-2"></i>
          {showForm ? "Cancelar" : "Agregar ubicación"}
        </button>
      </div>
      <div className="input-group mb-3">
        <span className="input-group-text bg-white"><i className="bi bi-search"></i></span>
        <input
          type="text"
          className="form-control bg-white text-dark"
          placeholder="Buscar ubicación..."
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
      </div>
      {showForm && (
        <form className="row g-3 mb-4" onSubmit={handleAgregar}>
          <div className="col-md-5">
            <input
              type="text"
              placeholder="Nombre de la ubicación"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              required
              maxLength={50}
              className="form-control bg-white text-dark"
              style={{ borderColor: '#ced4da' }}
            />
          </div>
          <div className="col-md-5">
            <input
              type="text"
              placeholder="Descripción (opcional)"
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              maxLength={100}
              className="form-control bg-white text-dark"
              style={{ borderColor: '#ced4da' }}
            />
          </div>
          <div className="col-md-2 d-grid">
            <button type="submit" disabled={agregando} className="btn btn-success">
              {agregando ? (
                <>
                  <i className="bi bi-arrow-repeat me-2"></i> Agregando...
                </>
              ) : (
                <>
                  <i className="bi bi-save me-2"></i> Agregar
                </>
              )}
            </button>
          </div>
        </form>
      )}
      {ubicacionesFiltradas.length === 0 ? (
        <div className="alert alert-info text-center my-4">
          <i className="bi bi-search fa-2x mb-2"></i>
          <h5>No se encontraron ubicaciones</h5>
          <p>Intenta con otros términos de búsqueda</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead className="table-light">
              <tr>
                <th style={{width: '60px'}}>#</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th style={{width: '140px'}}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ubicacionesFiltradas
                .slice()
                .sort((a, b) => a.id - b.id)
                .map((ubi) => (
                  <tr key={ubi.id}>
                    <td className="fw-bold">{ubi.id}</td>
                    <td>
                      {editId === ubi.id ? (
                        <input
                          type="text"
                          value={editNombre}
                          onChange={e => setEditNombre(e.target.value)}
                          maxLength={50}
                          className="form-control form-control-sm bg-white text-dark"
                          autoFocus
                        />
                      ) : (
                        <span>{ubi.nombre}</span>
                      )}
                    </td>
                    <td>
                      {ubi.descripcion ? (
                        <span>{ubi.descripcion}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {editId === ubi.id ? (
                        <>
                          <button
                            className="btn btn-success btn-sm me-2"
                            title="Guardar"
                            onClick={() => handleSave(ubi)}
                            type="button"
                          >
                            <i className="bi bi-save"></i>
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            title="Cancelar"
                            onClick={() => setEditId(null)}
                            type="button"
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn btn-primary btn-sm me-2"
                            title="Editar"
                            onClick={() => handleEdit(ubi)}
                            type="button"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            title="Eliminar"
                            onClick={() => handleDelete(ubi)}
                            type="button"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Ubicaciones;