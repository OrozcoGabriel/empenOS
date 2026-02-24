import React, { useState } from 'react';
import { buildApiUrl, buildUploadUrl } from '../config/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import './EmpresaConfig.css';

const diasSemana = [
  'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'
];

function EmpresaConfig({ empresa = {}, onActualizarEmpresaSeleccionada }) {
  const [form, setForm] = useState({
    id: empresa.id,
    nombre: empresa.nombre || '',
    domicilio: empresa.domicilio || '',
    ciudad: empresa.ciudad || '',
    estado: empresa.estado || '',
    cp: empresa.cp || '',
    rfc: empresa.rfc || '',
    url: empresa.url || '',
    consultarEdoCta: empresa.consultarEdoCta || '',
    telefonos: empresa.telefonos || '',
    correoContacto: empresa.correoContacto || '',
    correoReclamacion: empresa.correoReclamacion || '',
    aux1: empresa.aux1 || '',
    aux2: empresa.aux2 || '',
    aux3: empresa.aux3 || '',
    cuenta: empresa.cuenta || '',
    banco: empresa.banco || '',
    contratoFecha: empresa.contratoFecha || '',
    contratoNumero: empresa.contratoNumero || '',
    horarioLVDesdeDia: empresa.horarioLVDesdeDia || '',
    horarioLVHastaDia: empresa.horarioLVHastaDia || '',
    horarioLVDesdeHora: empresa.horarioLVDesdeHora || '',
    horarioLVHastaHora: empresa.horarioLVHastaHora || '',
    horarioSDDesdeDia: empresa.horarioSDDesdeDia || '',
    horarioSDHastaDia: empresa.horarioSDHastaDia || '',
    horarioSDDesdeHora: empresa.horarioSDDesdeHora || '',
    horarioSDHastaHora: empresa.horarioSDHastaHora || '',
    logo: empresa.logo || null,
  });

  const [logoPreview, setLogoPreview] = useState(
    empresa.logo ? (typeof empresa.logo === "string" ? empresa.logo : null) : null
  );

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = e => {
    const file = e.target.files[0];
    if (file) {
      setForm(prev => ({ ...prev, logo: file }));
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "logo" && value && typeof value !== "string") {
        formData.append("logo", value);
      } else if (key !== "logo") {
        formData.append(key, value);
      }
    });
    if (form.logo && typeof form.logo === "string") {
      formData.append("logo", form.logo);
    }

    try {
      const response = await fetch(buildApiUrl(`/api/empresas/${form.id}`), {
        method: 'PUT',
        body: formData,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        result = { mensaje: 'Respuesta inesperada del servidor (no es JSON).' };
      }

      if (response.ok) {
        alert('Empresa actualizada correctamente');
        if (onActualizarEmpresaSeleccionada) {
          onActualizarEmpresaSeleccionada({ ...empresa, ...form });
        }
      } else {
        alert('Error: ' + (result?.mensaje || 'Error desconocido'));
      }
    } catch (error) {
      alert('Error de red: ' + error.message);
    }
  };

  return (
    <div className="empresa-config-root py-4 animate__animated animate__fadeIn">
      <h2 className="empresa-config-title mb-4">Configuración de Empresa</h2>
      <form className="empresa-config-form" onSubmit={handleSubmit}>
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Nombre *</label>
            <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label className="form-label">Domicilio</label>
            <input className="form-control" name="domicilio" value={form.domicilio} onChange={handleChange} />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label">Ciudad</label>
            <input className="form-control" name="ciudad" value={form.ciudad} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Estado</label>
            <input className="form-control" name="estado" value={form.estado} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">CP</label>
            <input className="form-control" name="cp" value={form.cp} onChange={handleChange} />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label">RFC</label>
            <input className="form-control" name="rfc" value={form.rfc} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Url</label>
            <input className="form-control" name="url" value={form.url} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Consultar Edo Cta</label>
            <input className="form-control" name="consultarEdoCta" value={form.consultarEdoCta} onChange={handleChange} />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label">Teléfonos</label>
            <input className="form-control" name="telefonos" value={form.telefonos} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Correo de Contacto</label>
            <input className="form-control" name="correoContacto" value={form.correoContacto} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Correo Reclamación</label>
            <input className="form-control" name="correoReclamacion" value={form.correoReclamacion} onChange={handleChange} />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label">Aux 1</label>
            <input className="form-control" name="aux1" value={form.aux1} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Aux 2</label>
            <input className="form-control" name="aux2" value={form.aux2} onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Aux 3</label>
            <input className="form-control" name="aux3" value={form.aux3} onChange={handleChange} />
          </div>
        </div>
        <h5 className="empresa-config-section mt-4">Cuenta Bancaria Empresa</h5>
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Cuenta</label>
            <input className="form-control" name="cuenta" value={form.cuenta} onChange={handleChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Banco</label>
            <input className="form-control" name="banco" value={form.banco} onChange={handleChange} />
          </div>
        </div>
        <h5 className="empresa-config-section mt-4">Contrato</h5>
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Contrato Fecha *</label>
            <input
              type="date"
              className="form-control"
              name="contratoFecha"
              value={form.contratoFecha ? form.contratoFecha.slice(0, 10) : ''} // <-- solo yyyy-MM-dd
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Contrato Número</label>
            <input className="form-control" name="contratoNumero" value={form.contratoNumero} onChange={handleChange} />
          </div>
        </div>
        <h5 className="empresa-config-section mt-4">Horario Lunes a Viernes</h5>
        <div className="row mb-3">
          <div className="col-md-3">
            <label className="form-label">Desde Día</label>
            <select className="form-select" name="horarioLVDesdeDia" value={form.horarioLVDesdeDia} onChange={handleChange}>
              {diasSemana.slice(0, 5).map(dia => <option key={dia} value={dia}>{dia}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Hasta Día</label>
            <select className="form-select" name="horarioLVHastaDia" value={form.horarioLVHastaDia} onChange={handleChange}>
              {diasSemana.slice(0, 5).map(dia => <option key={dia} value={dia}>{dia}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Desde Hora</label>
            <input type="time" className="form-control" name="horarioLVDesdeHora" value={form.horarioLVDesdeHora} onChange={handleChange} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Hasta Hora</label>
            <input type="time" className="form-control" name="horarioLVHastaHora" value={form.horarioLVHastaHora} onChange={handleChange} />
          </div>
        </div>
        <h5 className="empresa-config-section mt-4">Horario Sábado y Domingo</h5>
        <div className="row mb-3">
          <div className="col-md-3">
            <label className="form-label">Desde Día</label>
            <select className="form-select" name="horarioSDDesdeDia" value={form.horarioSDDesdeDia} onChange={handleChange}>
              {diasSemana.slice(5).map(dia => <option key={dia} value={dia}>{dia}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Hasta Día</label>
            <select className="form-select" name="horarioSDHastaDia" value={form.horarioSDHastaDia} onChange={handleChange}>
              {diasSemana.slice(5).map(dia => <option key={dia} value={dia}>{dia}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Desde Hora</label>
            <input type="time" className="form-control" name="horarioSDDesdeHora" value={form.horarioSDDesdeHora} onChange={handleChange} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Hasta Hora</label>
            <input type="time" className="form-control" name="horarioSDHastaHora" value={form.horarioSDHastaHora} onChange={handleChange} />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-md-6">
            <label className="form-label">Logo de la empresa</label>
            <input
              className="form-control"
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
            />
            {logoPreview && (
              <div style={{ marginTop: 10 }}>
                <img
                  src={logoPreview.startsWith('blob:') ? logoPreview : buildUploadUrl(`empresa/${logoPreview}`)}
                  alt="Logo de la empresa"
                  style={{ maxWidth: 180, maxHeight: 120, borderRadius: 8, border: '1px solid #ccc' }}
                />
              </div>
            )}
          </div>
        </div>
        <div className="text-end">
          <button type="submit" className="btn empresa-config-btn">Guardar</button>
        </div>
      </form>
    </div>
  );
}

export default EmpresaConfig;