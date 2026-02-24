import React, { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./AgregarProducto.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const AgregarProducto = ({ empresa, onGuardado }) => {
  const [categorias, setCategorias] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [form, setForm] = useState({
    folio: 0,
    descripcion: "",
    id_categoria: "",
    id_ubicacion: "",
    costo: 0,
    precio: 0,
  });
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetch(buildApiUrl(`/api/categorias/empresa/${empresa.id}`))
      .then(res => res.json())
      .then(data => setCategorias(data));
    fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresa.id}`))
      .then(res => res.json())
      .then(data => setUbicaciones(data));
  }, [empresa]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const utilidad = (parseFloat(form.precio) || 0) - (parseFloat(form.costo) || 0);

  const handleSubmit = async e => {
    e.preventDefault();
    setGuardando(true);
    try {
      await fetch(buildApiUrl('/api/productos'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          id_empresa: empresa.id,
        }),
      });
      if (onGuardado) onGuardado();
    } catch (err) {
      alert("Error al guardar producto");
    }
    setGuardando(false);
  };

  return (
    <div className="container my-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="card-title mb-4"><i className="bi bi-plus-circle me-2"></i>Agregar nuevo producto</h2>
          <form onSubmit={handleSubmit} autoComplete="off">
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Datos principales</legend>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Folio
                    <input name="folio" type="number" value={form.folio} onChange={handleChange} className="form-control bg-white text-dark" min="0" required />
                  </label>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Descripción
                    <input name="descripcion" type="text" value={form.descripcion} onChange={handleChange} className="form-control bg-white text-dark" maxLength={100} required />
                  </label>
                </div>
              </div>
              <div className="row g-3 mt-2">
                <div className="col-md-4">
                  <label className="form-label">Categoría
                    <select name="id_categoria" value={form.id_categoria} onChange={handleChange} className="form-select" required>
                      <option value="">Seleccione...</option>
                      {categorias.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.id} - {cat.nombre}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Ubicación
                    <select name="id_ubicacion" value={form.id_ubicacion} onChange={handleChange} className="form-select" required>
                      <option value="">Seleccione...</option>
                      {ubicaciones.map(ubi => (
                        <option key={ubi.id} value={ubi.id}>{ubi.id} - {ubi.nombre}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </fieldset>
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Precios</legend>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Costo
                    <input name="costo" type="number" step="0.01" value={form.costo} onChange={handleChange} className="form-control bg-white text-dark" min="0" required />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Precio
                    <input name="precio" type="number" step="0.01" value={form.precio} onChange={handleChange} className="form-control bg-white text-dark" min="0" required />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Utilidad
                    <input type="text" value={utilidad.toFixed(2)} readOnly className="form-control bg-light border" />
                  </label>
                </div>
              </div>
            </fieldset>
            <div className="d-flex align-items-center gap-2">
              <button type="submit" className="btn btn-success" disabled={guardando}>
                <i className="bi bi-save me-2"></i>{guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgregarProducto;