import React, { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./Categorias.css";

const Categorias = ({ empresa }) => {
  const [categorias, setCategorias] = useState([]);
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
    const fetchCategorias = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          buildApiUrl(`/api/categorias/empresa/${empresa.id}`)
        );
        const data = await res.json();
        setCategorias(data);
      } catch {
        setCategorias([]);
      }
      setLoading(false);
    };
    if (empresa?.id) fetchCategorias();
  }, [empresa]);

  const handleAgregar = async (e) => {
    e.preventDefault();
    setAgregando(true);
    try {
      await fetch(buildApiUrl('/api/categorias'), {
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
      // Recargar categorías
      const res = await fetch(
        buildApiUrl(`/api/categorias/empresa/${empresa.id}`)
      );
      const data = await res.json();
      setCategorias(data);
    } catch { }
    setAgregando(false);
  };

  const handleEdit = (cat) => {
    setEditId(cat.id);
    setEditNombre(cat.nombre);
  };

  const handleSave = async (cat) => {
    // Aquí deberías hacer la petición PUT/PATCH para actualizar el nombre
    await fetch(buildApiUrl(`/api/categorias/${cat.id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: editNombre }),
    });
    // Recargar categorías
    const res = await fetch(
      buildApiUrl(`/api/categorias/empresa/${empresa.id}`)
    );
    const data = await res.json();
    setCategorias(data);
    setEditId(null);
  };

  const handleDelete = async (cat) => {
    if (window.confirm(`¿Seguro que deseas eliminar a ${cat.nombre}?`)) {
      // Aquí deberías hacer la petición DELETE
      await fetch(buildApiUrl(`/api/categorias/${cat.id}`), {
        method: "DELETE",
      });
      // Recargar categorías
      const res = await fetch(
        buildApiUrl(`/api/categorias/empresa/${empresa.id}`)
      );
      const data = await res.json();
      setCategorias(data);
    }
  };

  // Filtrar categorías según la búsqueda
  const categoriasFiltradas = categorias.filter(cat =>
    `${cat.nombre} ${cat.descripcion ?? ""} ${cat.id}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  // Función para exportar categorías a CSV
  const exportarCSV = () => {
    if (categoriasFiltradas.length === 0) return;
    const encabezados = ["ID", "Nombre", "Descripción"];
    const filas = categoriasFiltradas.map(c =>
      [
        c.id,
        c.nombre,
        c.descripcion || ""
      ].map(val => `"${(val ?? "").toString().replace(/"/g, '""')}"`).join(",")
    );
    const csv = [encabezados.join(","), ...filas].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "categorias.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading)
    return <div className="categorias-loading">Cargando categorías...</div>;
  if (categorias.length === 0 && !showForm)
    return (
      <div className="categorias-vacio">
        No hay categorías registradas.
        <button
          className="btn-agregar-categoria"
          onClick={() => setShowForm(true)}
        >
          + Agregar categoría
        </button>
      </div>
    );

  return (
    <div className="categorias-container">
      <div className="categorias-header">
        <h2 className="categorias-titulo">
          <i className="fas fa-tags"></i>
          Categorías de Inventario
        </h2>
        <div className="categorias-acciones">
          <button
            className="btn-exportar"
            onClick={exportarCSV}
            disabled={categoriasFiltradas.length === 0}
          >
            <i className="bi bi-download"></i>
            Exportar CSV
          </button>
          <button
            className="btn-agregar-categoria"
            onClick={() => setShowForm(!showForm)}
          >
            <i className="bi bi-plus-lg"></i>
            {showForm ? "Cancelar" : "Agregar Categoría"}
          </button>
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div className="busqueda-container">
        <i className="bi bi-search busqueda-icon"></i>
        <input
          type="text"
          className="busqueda-input"
          placeholder="Buscar categorías por nombre, descripción..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {showForm && (
        <div className="form-container">
      <form className="row g-3 mb-4" onSubmit={handleAgregar}>
        <div className="col-md-5">
          <input
            type="text"
            placeholder="Nombre de la categoría"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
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
            onChange={(e) => setDescripcion(e.target.value)}
            maxLength={100}
            className="form-control bg-white text-dark"
            style={{ borderColor: '#ced4da' }}
          />
        </div>
        <div className="col-md-2 d-grid">
          <button type="submit" disabled={agregando} className="btn btn-success">
            {agregando ? (
              <>
                <i className="fas fa-spinner fa-spin me-2"></i>
                Agregando...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Agregar
              </>
            )}
          </button>
        </div>
      </form>
        </div>
      )}

      {categoriasFiltradas.length === 0 ? (
        <div className="alert alert-info text-center my-4">
          <i className="fas fa-search fa-2x mb-2"></i>
          <h5>No se encontraron categorías</h5>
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
              {categoriasFiltradas
                .slice()
                .sort((a, b) => a.id - b.id)
                .map((cat) => (
                  <tr key={cat.id}>
                    <td className="fw-bold">{cat.id}</td>
                    <td>
                      {editId === cat.id ? (
                        <input
                          type="text"
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          maxLength={50}
                          className="form-control form-control-sm bg-white text-dark"
                          autoFocus
                        />
                      ) : (
                        <span>{cat.nombre}</span>
                      )}
                    </td>
                    <td>
                      {cat.descripcion ? (
                        <span>{cat.descripcion}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {editId === cat.id ? (
                        <>
                          <button
                            className="btn btn-success btn-sm me-2"
                            title="Guardar"
                            onClick={() => handleSave(cat)}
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
                            onClick={() => handleEdit(cat)}
                            type="button"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            title="Eliminar"
                            onClick={() => handleDelete(cat)}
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

export default Categorias;
