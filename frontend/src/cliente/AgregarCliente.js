
import React, { useState, useEffect } from "react";
import { buildApiUrl } from '../config/api';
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

const AgregarCliente = ({ empresa, clienteEditar = null, onFinish }) => {
  const [form, setForm] = useState(
    clienteEditar || {
      // Principal
      nombres: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      calle: "",
      numero: "",
      colonia: "",
      cp: "",
      correo: "",
      telPrincipal: "",
      telSecundario: "",
      ciudad: "",
      estado: "",
      // Adicionales
      adicional: "",
      domicilioAdicional1: "",
      domicilioAdicional2: "",
      adicional2: "",
      notas: "",
      publicidad: "",
    }
  );
  const [identificacion, setIdentificacion] = useState([]); // Cambia a array
  const [comprobante, setComprobante] = useState([]); // Cambia a array

 useEffect(() => {
  if (clienteEditar) setForm(clienteEditar);
}, [clienteEditar]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleIdentificacion = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 2) {
      alert("Solo puedes subir máximo 2 archivos para Identificación/Elector.");
      e.target.value = null;
      setIdentificacion([]);
      return;
    }
    setIdentificacion(files);
  };

  const handleComprobante = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 2) {
      alert("Solo puedes subir máximo 2 archivos para Comprobante de domicilio.");
      e.target.value = null;
      setComprobante([]);
      return;
    }
    setComprobante(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Solo validar archivos si es un nuevo cliente
    if (!clienteEditar) {
      if (identificacion.length === 0 || identificacion.length > 2) {
        alert("Debes subir 1 o 2 archivos de Identificación/Elector.");
        return;
      }
      if (comprobante.length === 0 || comprobante.length > 2) {
        alert("Debes subir 1 o 2 archivos de Comprobante de domicilio.");
        return;
      }
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    data.append("id_empresa", empresa.id);

    identificacion.forEach((file) => {
      data.append("identificacion", file);
    });

    comprobante.forEach((file) => {
      data.append("comprobante", file);
    });

    let url = buildApiUrl("/api/clientes");
    let method = "POST";
    if (clienteEditar) {
      url = buildApiUrl(`/api/clientes/${clienteEditar.id}`);
      method = "PUT";
    }

    const res = await fetch(url, {
      method,
      body: data,
    });
    const result = await res.json();
    if (result.ok) {
      alert(clienteEditar ? "Cliente actualizado" : "Cliente guardado");
      setForm({
        nombres: "",
        apellidoPaterno: "",
        apellidoMaterno: "",
        calle: "",
        numero: "",
        colonia: "",
        titular: "",
        cp: "",
        correo: "",
        telPrincipal: "",
        telSecundario: "",
        ciudad: "",
        estado: "",
        adicional: "",
        domicilioAdicional1: "",
        domicilioAdicional2: "",
        adicional2: "",
        notas: "",
        publicidad: "",
      });
      setIdentificacion([]);
      setComprobante([]);
      if (onFinish) onFinish(); // Esto hará que se muestre la lista de clientes
    } else {
      alert("Error: " + result.error);
    }
  };

  return (
    <div className="container my-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="card-title mb-4">{clienteEditar ? 'Editar Cliente' : 'Agregar Cliente'}</h2>
          <form onSubmit={handleSubmit}>
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Principal</legend>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Nombre(s) <span className="text-danger">*</span>
                    <input type="text" name="nombres" value={form.nombres} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Apellido Paterno <span className="text-danger">*</span>
                    <input type="text" name="apellidoPaterno" value={form.apellidoPaterno} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Apellido Materno <span className="text-danger">*</span>
                    <input type="text" name="apellidoMaterno" value={form.apellidoMaterno} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Calle <span className="text-danger">*</span>
                    <input type="text" name="calle" value={form.calle} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Número <span className="text-danger">*</span>
                    <input type="number" name="numero" value={form.numero} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Colonia <span className="text-danger">*</span>
                    <input type="text" name="colonia" value={form.colonia} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">CP <span className="text-danger">*</span>
                    <input type="number" name="cp" value={form.cp} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Correo Electrónico <span className="text-danger">*</span>
                    <input type="email" name="correo" value={form.correo} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tel. Principal <span className="text-danger">*</span>
                    <input type="tel" name="telPrincipal" value={form.telPrincipal} onChange={handleChange} required pattern="[0-9]{10}" title="Debe ser un número de 10 dígitos" className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tel. Secundario
                    <input type="tel" name="telSecundario" value={form.telSecundario} onChange={handleChange} pattern="[0-9]{10}" title="Debe ser un número de 10 dígitos" className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Ciudad <span className="text-danger">*</span>
                    <input type="text" name="ciudad" value={form.ciudad} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Estado <span className="text-danger">*</span>
                    <input type="text" name="estado" value={form.estado} onChange={handleChange} required className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Identificación/Elector <span className="text-danger">*</span>
                    <input type="file" name="identificacion" accept="image/*,application/pdf" onChange={handleIdentificacion} required={!clienteEditar} multiple className="form-control bg-white text-dark" />
                    <span className="form-text">Imagen o PDF</span>
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Comprobante de domicilio <span className="text-danger">*</span>
                    <input type="file" name="comprobante" accept="image/*,application/pdf" onChange={handleComprobante} required={!clienteEditar} multiple className="form-control bg-white text-dark" />
                    <span className="form-text">Imagen o PDF</span>
                  </label>
                </div>
              </div>
            </fieldset>
            <fieldset className="mb-4">
              <legend className="fs-5 mb-3">Adicionales</legend>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Adicional
                    <input type="text" name="adicional" value={form.adicional} onChange={handleChange} className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Domicilio Adicional 1
                    <input type="text" name="domicilioAdicional1" value={form.domicilioAdicional1} onChange={handleChange} className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Adicional 2
                    <input type="text" name="adicional2" value={form.adicional2} onChange={handleChange} className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Domicilio Adicional 2
                    <input type="text" name="domicilioAdicional2" value={form.domicilioAdicional2} onChange={handleChange} className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Notas
                    <input type="text" name="notas" value={form.notas} onChange={handleChange} className="form-control bg-white text-dark" />
                  </label>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Publicidad
                    <select name="publicidad" value={form.publicidad} onChange={handleChange} className="form-select">
                      {publicidadOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </fieldset>
            <div className="d-flex align-items-center gap-2">
              <button type="submit" className="btn btn-success">
                <i className="bi bi-save me-2"></i>Guardar
              </button>
              {clienteEditar && (
                <button type="button" onClick={onFinish} className="btn btn-secondary">
                  <i className="bi bi-x-lg me-2"></i>Cancelar
                </button>
              )}
            </div>
            <div className="form-text mt-3">
              <span className="text-danger">*</span> Campos obligatorios
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgregarCliente;