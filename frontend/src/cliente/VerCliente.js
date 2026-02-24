
import React, { useState, useEffect } from "react";
import { buildApiUrl, buildUploadUrl } from '../config/api';
import "./AgregarCliente.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const publicidadOptions = [
  "INTERNET",
  "RADIO",
  "TELEVISIÓN",
  "RECOMENDACIÓN",
  "VOLANTE",
  "OTRO",
];

const VerCliente = ({ cliente, onFinish }) => {
  const [clienteActual, setClienteActual] = useState(cliente);

  // Si cambia el cliente recibido por props, actualiza el estado local
  useEffect(() => {
    setClienteActual(cliente);
  }, [cliente]);

  if (!clienteActual) return null;

  // Asegura que identificacion y comprobante sean arrays
  let identificacion = [];
  if (Array.isArray(clienteActual.identificacion)) {
    identificacion = clienteActual.identificacion;
  } else if (typeof clienteActual.identificacion === "string" && clienteActual.identificacion !== "") {
    try {
      identificacion = JSON.parse(clienteActual.identificacion);
      if (!Array.isArray(identificacion)) identificacion = [clienteActual.identificacion];
    } catch {
      identificacion = [clienteActual.identificacion];
    }
  }

  let comprobante = [];
  if (Array.isArray(clienteActual.comprobante)) {
    comprobante = clienteActual.comprobante;
  } else if (typeof clienteActual.comprobante === "string" && clienteActual.comprobante !== "") {
    try {
      comprobante = JSON.parse(clienteActual.comprobante);
      if (!Array.isArray(comprobante)) comprobante = [clienteActual.comprobante];
    } catch {
      comprobante = [clienteActual.comprobante];
    }
  }

  // Función para eliminar archivo y refrescar datos
  const handleEliminarArchivo = async (tipo, nombreArchivo) => {
    if (!window.confirm("¿Seguro que deseas eliminar este archivo?")) return;
    const res = await fetch(
      buildApiUrl(`/api/clientes/${clienteActual.id}/archivo`),
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, nombreArchivo }),
      }
    );
    const result = await res.json();
    if (result.ok) {
      // Vuelve a pedir el cliente actualizado al backend
      const resCliente = await fetch(buildApiUrl(`/api/clientes/empresa/${clienteActual.id_empresa}`));
      const clientesEmpresa = await resCliente.json();
      // Busca el cliente actualizado por id
      const actualizado = clientesEmpresa.find(c => c.id === clienteActual.id);
      setClienteActual(actualizado);
      alert("Archivo eliminado");
    } else {
      alert("Error al eliminar archivo: " + result.error);
    }
  };

  return (
    <div className="container my-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="card-title mb-4">Detalle del Cliente</h2>
          <form onSubmit={e => e.preventDefault()}>
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Principal</legend>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Nombre(s)
                    <input type="text" value={clienteActual.nombres} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Apellido Paterno
                    <input type="text" value={clienteActual.apellidoPaterno} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Apellido Materno
                    <input type="text" value={clienteActual.apellidoMaterno} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Calle
                    <input type="text" value={clienteActual.calle} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Número
                    <input type="text" value={clienteActual.numero} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Colonia
                    <input type="text" value={clienteActual.colonia} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">CP
                    <input type="text" value={clienteActual.cp} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Correo Electrónico
                    <input type="email" value={clienteActual.correo} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tel. Principal
                    <input type="tel" value={clienteActual.telPrincipal} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tel. Secundario
                    <input type="tel" value={clienteActual.telSecundario} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Ciudad
                    <input type="text" value={clienteActual.ciudad} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Estado
                    <input type="text" value={clienteActual.estado} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Identificación/Elector
                    <div>
                      {identificacion && Array.isArray(identificacion) && identificacion.length > 0 ? (
                        identificacion.map((file, idx) => (
                          <span key={file} className="me-2 d-inline-flex align-items-center">
                            <button type="button" onClick={() => window.open(buildUploadUrl(`clientes/${file}`), "_blank")} className="btn btn-sm btn-outline-primary me-1">
                              <i className="bi bi-eye"></i> Ver {idx + 1}
                            </button>
                            <button type="button" title="Eliminar archivo" className="btn btn-sm btn-outline-danger" onClick={() => handleEliminarArchivo("identificacion", file)}>
                              <i className="bi bi-trash"></i>
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-muted">No disponible</span>
                      )}
                    </div>
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Comprobante de domicilio
                    <div>
                      {comprobante && Array.isArray(comprobante) && comprobante.length > 0 ? (
                        comprobante.map((file, idx) => (
                          <span key={file} className="me-2 d-inline-flex align-items-center">
                            <button type="button" onClick={() => window.open(buildUploadUrl(`clientes/${file}`), "_blank")} className="btn btn-sm btn-outline-primary me-1">
                              <i className="bi bi-eye"></i> Ver {idx + 1}
                            </button>
                            <button type="button" title="Eliminar archivo" className="btn btn-sm btn-outline-danger" onClick={() => handleEliminarArchivo("comprobante", file)}>
                              <i className="bi bi-trash"></i>
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-muted">No disponible</span>
                      )}
                    </div>
                  </label>
                </div>
              </div>
            </fieldset>
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Adicionales</legend>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Adicional
                    <input type="text" value={clienteActual.adicional} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Domicilio Adicional 1
                    <input type="text" value={clienteActual.domicilioAdicional1} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Adicional 2
                    <input type="text" value={clienteActual.adicional2} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Domicilio Adicional 2
                    <input type="text" value={clienteActual.domicilioAdicional2} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Notas
                    <input type="text" value={clienteActual.notas} readOnly disabled className="form-control bg-secondary-subtle text-dark border" style={{background:'#e9ecef'}} />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Publicidad
                    <select value={clienteActual.publicidad} disabled className="form-select">
                      {publicidadOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </fieldset>
            <div className="d-flex align-items-center gap-2">
              <button type="button" className="btn btn-secondary" onClick={onFinish}>
                <i className="bi bi-x-lg me-2"></i>Cerrar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerCliente;