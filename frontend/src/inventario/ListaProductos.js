import React, { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./ListaProductos.css";
import AgregarProducto from "./AgregarProducto";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const ListaProductos = ({ empresa, onVer, onEditar, onEliminar }) => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAgregar, setShowAgregar] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      try {
        const res = await fetch(buildApiUrl(`/api/productos/empresa/${empresa.id}`));
        const data = await res.json();
        setProductos(data);
      } catch {
        setProductos([]);
      }
      setLoading(false);
    };
    if (empresa?.id) fetchProductos();
  }, [empresa, showAgregar]);

  // Filtrado de productos según la búsqueda
  const productosFiltrados = productos.filter((producto) => {
    const texto = `${producto.descripcion} ${producto.categoria_nombre || ''} ${producto.ubicacion_nombre || ''}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase());
  });

  // Función para exportar productos a CSV
  const exportarCSV = () => {
    if (productosFiltrados.length === 0) return;
    const encabezados = [
      "ID",
      "Descripción",
      "Categoría",
      "Ubicación",
      "Costo",
      "Precio",
      "Utilidad"
    ];
    const filas = productosFiltrados.map(p =>
      [
        p.id,
        p.descripcion,
        p.categoria_nombre || p.id_categoria,
        p.ubicacion_nombre || p.id_ubicacion,
        parseFloat(p.costo).toFixed(2),
        parseFloat(p.precio).toFixed(2),
        (parseFloat(p.precio) - parseFloat(p.costo)).toFixed(2)
      ].map(val => `"${(val ?? "").toString().replace(/"/g, '""')}"`).join(",")
    );
    const csv = [encabezados.join(","), ...filas].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "productos.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando productos...</span>
        </div>
      </div>
    );

  if (productos.length === 0)
    return (
      <div className="container my-4">
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="card-title mb-0"><i className="bi bi-boxes me-2"></i>Inventario</h2>
              <button className="btn btn-success" onClick={() => setShowAgregar(true)}>
                <i className="bi bi-plus-lg me-1"></i>Agregar producto
              </button>
            </div>
            <div className="alert alert-info text-center my-4">
              <i className="bi bi-box"></i> No hay productos registrados.
            </div>
          </div>
        </div>
        {showAgregar && (
          <Modal onClose={() => setShowAgregar(false)}>
            <AgregarProducto empresa={empresa} onGuardado={() => setShowAgregar(false)} />
          </Modal>
        )}
      </div>
    );

  return (
    <div className="container my-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="card-title mb-0"><i className="bi bi-boxes me-2"></i>Inventario</h2>
            <div>
              <button className="btn btn-success me-2" onClick={() => setShowAgregar(true)}>
                <i className="bi bi-plus-lg me-1"></i>Agregar producto
              </button>
              <button className="btn btn-outline-secondary" onClick={exportarCSV} disabled={productosFiltrados.length === 0}>
                <i className="bi bi-download me-1"></i>Exportar CSV
              </button>
            </div>
          </div>
          <div className="row mb-3">
            <div className="col-md-6">
              <input
                type="text"
                placeholder="Buscar productos por descripción, categoría, ubicación..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className="form-control"
              />
            </div>
          </div>
          {productosFiltrados.length === 0 ? (
            <div className="alert alert-warning text-center my-4">
              <i className="bi bi-search"></i> No se encontraron productos con ese criterio.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Descripción</th>
                    <th>Categoría</th>
                    <th>Ubicación</th>
                    <th>Costo</th>
                    <th>Precio</th>
                    <th>Utilidad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.map(prod => (
                    <tr key={prod.id}>
                      <td>{prod.id}</td>
                      <td>{prod.descripcion}</td>
                      <td>{prod.categoria_nombre || prod.id_categoria}</td>
                      <td>{prod.ubicacion_nombre || prod.id_ubicacion}</td>
                      <td>${parseFloat(prod.costo).toFixed(2)}</td>
                      <td>${parseFloat(prod.precio).toFixed(2)}</td>
                      <td>${(parseFloat(prod.precio) - parseFloat(prod.costo)).toFixed(2)}</td>
                      <td>
                        <button className="btn btn-sm btn-primary me-1" onClick={() => onVer && onVer(prod)}>
                          <i className="bi bi-eye"></i> Ver
                        </button>
                        <button className="btn btn-sm btn-success me-1" onClick={() => onEditar && onEditar(prod)}>
                          <i className="bi bi-pencil"></i> Editar
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => onEliminar && onEliminar(prod)}>
                          <i className="bi bi-trash"></i> Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {showAgregar && (
        <Modal onClose={() => setShowAgregar(false)}>
          <AgregarProducto empresa={empresa} onGuardado={() => setShowAgregar(false)} />
        </Modal>
      )}
    </div>
  );
};

// Modal simple reutilizable
function Modal({ children, onClose }) {
  return (
    <div className="modal-bg">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
}

export default ListaProductos;