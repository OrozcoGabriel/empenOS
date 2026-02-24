import React, { useState } from 'react';
import { buildApiUrl } from '../config/api';

const Cuentas = ({ empresa, cuentas, onCuentasActualizadas }) => {
  const [showNuevaCuenta, setShowNuevaCuenta] = useState(false);
  const [cuentaEditar, setCuentaEditar] = useState(null);

  return (
    <div className="cuentas-manager">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>
          <i className="bi bi-wallet2 me-2"></i>
          Gestión de Cuentas
        </h4>
        <button
          className="btn btn-success d-flex align-items-center"
          onClick={() => setShowNuevaCuenta(true)}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Nueva Cuenta
        </button>
      </div>

      {cuentas.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-wallet2 display-3 text-muted mb-3"></i>
            <h5 className="text-muted">No hay cuentas configuradas</h5>
            <p className="text-muted">Agrega tu primera cuenta para comenzar a registrar movimientos de caja</p>
            <button
              className="btn btn-success d-flex align-items-center"
              onClick={() => setShowNuevaCuenta(true)}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Crear Primera Cuenta
            </button>
          </div>
        </div>
      ) : (
        <div className="row">
          {cuentas.map(cuenta => (
            <div key={cuenta.id} className="col-lg-4 col-md-6 mb-4">
              <CuentaCard
                cuenta={cuenta}
                onEditar={() => setCuentaEditar(cuenta)}
                onActualizar={onCuentasActualizadas}
              />
            </div>
          ))}
        </div>
      )}

      {showNuevaCuenta && (
        <FormularioCuenta
          empresa={empresa}
          onClose={() => setShowNuevaCuenta(false)}
          onSuccess={() => {
            setShowNuevaCuenta(false);
            onCuentasActualizadas();
          }}
        />
      )}

      {cuentaEditar && (
        <FormularioCuenta
          empresa={empresa}
          cuenta={cuentaEditar}
          onClose={() => setCuentaEditar(null)}
          onSuccess={() => {
            setCuentaEditar(null);
            onCuentasActualizadas();
          }}
        />
      )}
    </div>
  );
};

const CuentaCard = ({ cuenta, onEditar, onActualizar }) => {
  const saldo = parseFloat(cuenta.saldo);
  const saldoInicial = parseFloat(cuenta.saldoInicial);
  const diferencia = saldo - saldoInicial;

  const getIconoByCuenta = (tipo) => {
    switch (tipo) {
      case 'caja_chica': return 'bi bi-cash-stack';
      case 'caja_fuerte': return 'bi bi-safe';
      case 'banco': return 'bi bi-bank';
      case 'prestamos': return 'bi bi-handshake';
      case 'utilidades': return 'bi bi-graph-up-arrow';
      case 'gastos': return 'bi bi-graph-down-arrow';
      default: return 'bi bi-wallet2';
    }
  };

  const getColorByCuenta = (tipo) => {
    switch (tipo) {
      case 'caja_chica': return 'success';
      case 'caja_fuerte': return 'primary';
      case 'banco': return 'info';
      case 'prestamos': return 'warning';
      case 'utilidades': return 'success';
      case 'gastos': return 'danger';
      default: return 'secondary';
    }
  };

  const getTipoNombre = (tipo) => {
    switch (tipo) {
      case 'caja_chica': return 'Caja Chica';
      case 'caja_fuerte': return 'Caja Fuerte';
      case 'banco': return 'Banco';
      case 'prestamos': return 'Préstamos';
      case 'utilidades': return 'Utilidades';
      case 'gastos': return 'Gastos';
      default: return tipo.charAt(0).toUpperCase() + tipo.slice(1);
    }
  };

  return (
    <div className="card cuenta-card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <i className={`${getIconoByCuenta(cuenta.tipo)} me-2 text-${getColorByCuenta(cuenta.tipo)}`}></i>
          <strong>{cuenta.nombre}</strong>
        </div>
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={onEditar}
        >
          <i className="fas fa-edit"></i>
        </button>
      </div>
      <div className="card-body">
        <div className="text-center mb-3">
          <h3 className={`mb-0 ${saldo >= 0 ? 'text-success' : 'text-danger'}`}>
            ${saldo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </h3>
          <small className="text-muted">Saldo actual</small>
        </div>
        
        <div className="row text-center">
          <div className="col-6">
            <div className="border-end">
              <div className="text-muted small">Saldo inicial</div>
              <div className="fw-bold">
                ${saldoInicial.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className="text-muted small">Diferencia</div>
            <div className={`fw-bold ${diferencia >= 0 ? 'text-success' : 'text-danger'}`}>
              {diferencia >= 0 ? '+' : ''}${diferencia.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {cuenta.descripcion && (
          <div className="mt-3 pt-3 border-top">
            <small className="text-muted">{cuenta.descripcion}</small>
          </div>
        )}

        <div className="mt-3 pt-3 border-top">
          <small className="text-muted">
            <span className={`badge bg-${getColorByCuenta(cuenta.tipo)}`}>
              {getTipoNombre(cuenta.tipo)}
            </span>
          </small>
        </div>
      </div>
    </div>
  );
};

const FormularioCuenta = ({ empresa, cuenta = null, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    nombre: cuenta?.nombre || '',
    tipo: cuenta?.tipo || 'caja_chica',
    saldoInicial: cuenta?.saldoInicial || '',
    descripcion: cuenta?.descripcion || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const esEdicion = !!cuenta;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const url = esEdicion 
        ? buildApiUrl(`/api/caja/cuentas/${cuenta.id}`)
        : buildApiUrl('/api/caja/cuentas');

      const method = esEdicion ? 'PUT' : 'POST';
      
      const body = esEdicion 
        ? formData
        : { ...formData, id_empresa: empresa.id };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const result = await res.json();

      if (res.ok) {
        onSuccess();
      } else {
        setError(result.mensaje || 'Error al guardar cuenta');
      }
    } catch (error) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="fas fa-wallet me-2"></i>
              {esEdicion ? 'Editar Cuenta' : 'Nueva Cuenta'}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Nombre de la cuenta</label>
                <input
                  type="text"
                  name="nombre"
                  className="form-control"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Caja chica, Banco principal, etc."
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo de cuenta</label>
                <select
                  name="tipo"
                  className="form-select"
                  value={formData.tipo}
                  onChange={handleChange}
                  required
                  disabled={esEdicion} // No permitir cambiar tipo en edición
                >
                  <option value="caja_chica">Caja Chica</option>
                  <option value="caja_fuerte">Caja Fuerte</option>
                  <option value="banco">Banco</option>
                  <option value="prestamos">Préstamos</option>
                  <option value="utilidades">Utilidades</option>
                  <option value="gastos">Gastos</option>
                </select>
                {esEdicion && (
                  <small className="text-muted">
                    No se puede cambiar el tipo de cuenta después de crearla
                  </small>
                )}
              </div>

              {!esEdicion && (
                <div className="mb-3">
                  <label className="form-label">Saldo inicial</label>
                  <div className="input-group">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      name="saldoInicial"
                      className="form-control"
                      value={formData.saldoInicial}
                      onChange={handleChange}
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <small className="form-text text-muted">
                    Monto con el que inicia esta cuenta
                  </small>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Descripción (opcional)</label>
                <textarea
                  name="descripcion"
                  className="form-control"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Descripción adicional de la cuenta"
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Guardando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save me-1"></i>
                    {esEdicion ? 'Actualizar' : 'Crear'} Cuenta
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Cuentas;
