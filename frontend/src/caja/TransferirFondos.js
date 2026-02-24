import React, { useState } from 'react';
import { buildApiUrl } from '../config/api';

const TransferirFondos = ({ empresa, cuentas, usuario, onClose, onTransferenciaExitosa }) => {
  const [formData, setFormData] = useState({
    id_cuenta_origen: '',
    id_cuenta_destino: '',
    monto: '',
    concepto: '',
    descripcion: '',
    referencia: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const conceptosComunes = [
    'Reposición de capital',
    'Transferencia de fondos',
    'Retiro de efectivo',
    'Depósito en bóveda',
    'Movimiento interno',
    'Ajuste de saldos'
  ];

  // Filtrar cuentas disponibles según la selección
  const getCuentasDisponibles = (tipo) => {
    if (tipo === 'origen') {
      return cuentas.filter(cuenta => 
        cuenta.tipo !== 'utilidades' && 
        cuenta.tipo !== 'gastos' &&
        cuenta.id !== formData.id_cuenta_destino
      );
    } else {
      return cuentas.filter(cuenta => 
        cuenta.tipo !== 'utilidades' && 
        cuenta.tipo !== 'gastos' &&
        cuenta.id !== formData.id_cuenta_origen
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConceptoComun = (concepto) => {
    setFormData(prev => ({
      ...prev,
      concepto: concepto
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(buildApiUrl('/api/caja/transferencias'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          id_empresa: empresa.id,
          monto: parseFloat(formData.monto),
          usuario: usuario?.nombre || usuario || 'sistema'
        })
      });

      const result = await res.json();

      if (res.ok) {
        onTransferenciaExitosa(result.detalle);
      } else {
        if (result.codigo === 'SALDO_INSUFICIENTE') {
          setError(`${result.mensaje}\n\n💡 Verifique el saldo de la cuenta origen`);
        } else {
          setError(result.mensaje || 'Error al realizar transferencia');
        }
      }
    } catch (error) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const cuentaOrigen = cuentas.find(c => c.id == formData.id_cuenta_origen);
  const cuentaDestino = cuentas.find(c => c.id == formData.id_cuenta_destino);

  return (
    <div 
      className="modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1055,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div 
        className="modal-dialog modal-lg"
        style={{
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto'
        }}
      >
        <div 
          className="modal-content"
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
            border: '1px solid #e9ecef',
            width: '100%'
          }}
        >
          <div 
            className="modal-header"
            style={{
              background: 'linear-gradient(135deg, #5baf81 0%, #4a9c6d 100%)',
              color: 'white',
              padding: '1.5rem 2rem',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: 'none'
            }}
          >
            <h5 
              className="modal-title"
              style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                margin: 0,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <i className="bi bi-arrow-left-right me-2"></i>
              Transferir Fondos Entre Cuentas
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                color: 'white',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                fontSize: '20px'
              }}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div 
              className="modal-body"
              style={{
                padding: '2rem',
                backgroundColor: 'white',
                color: '#495057'
              }}
            >
              {error && (
                <div className="alert alert-danger" role="alert" style={{whiteSpace: 'pre-line'}}>
                  {error}
                </div>
              )}

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Cuenta origen</label>
                  <select
                    name="id_cuenta_origen"
                    className="form-select"
                    value={formData.id_cuenta_origen}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar cuenta origen...</option>
                    {getCuentasDisponibles('origen').map(cuenta => (
                      <option key={cuenta.id} value={cuenta.id}>
                        {cuenta.nombre} (${parseFloat(cuenta.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })})
                      </option>
                    ))}
                  </select>
                  {cuentaOrigen && (
                    <small className="text-muted">
                      Saldo disponible: ${parseFloat(cuentaOrigen.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </small>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Cuenta destino</label>
                  <select
                    name="id_cuenta_destino"
                    className="form-select"
                    value={formData.id_cuenta_destino}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar cuenta destino...</option>
                    {getCuentasDisponibles('destino').map(cuenta => (
                      <option key={cuenta.id} value={cuenta.id}>
                        {cuenta.nombre} (${parseFloat(cuenta.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Monto a transferir</label>
                  <div className="input-group">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      name="monto"
                      className="form-control"
                      value={formData.monto}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      max={cuentaOrigen ? parseFloat(cuentaOrigen.saldo) : undefined}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Referencia</label>
                  <input
                    type="text"
                    name="referencia"
                    className="form-control"
                    value={formData.referencia}
                    onChange={handleChange}
                    placeholder="No. operación, recibo, etc."
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Concepto</label>
                <input
                  type="text"
                  name="concepto"
                  className="form-control"
                  value={formData.concepto}
                  onChange={handleChange}
                  placeholder="Motivo de la transferencia"
                  required
                />
                <div className="mt-2">
                  <small className="text-muted">Conceptos comunes:</small>
                  <div className="mt-1">
                    {conceptosComunes.map((concepto, index) => (
                      <button
                        key={index}
                        type="button"
                        className="btn btn-outline-secondary btn-sm me-1 mb-1"
                        onClick={() => handleConceptoComun(concepto)}
                      >
                        {concepto}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Descripción (opcional)</label>
                <textarea
                  name="descripcion"
                  className="form-control"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Detalles adicionales de la transferencia"
                ></textarea>
              </div>

              {/* Vista previa de la transferencia */}
              {cuentaOrigen && cuentaDestino && formData.monto && (
                <div className="alert alert-info">
                  <h6>Vista previa de la transferencia:</h6>
                  <p className="mb-1">
                    <strong>De:</strong> {cuentaOrigen.nombre} 
                    <span className="text-muted"> (Saldo actual: ${parseFloat(cuentaOrigen.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })})</span>
                  </p>
                  <p className="mb-1">
                    <strong>A:</strong> {cuentaDestino.nombre}
                    <span className="text-muted"> (Saldo actual: ${parseFloat(cuentaDestino.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })})</span>
                  </p>
                  <p className="mb-0">
                    <strong>Monto:</strong> ${parseFloat(formData.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              )}
            </div>

            <div 
              className="modal-footer"
              style={{
                backgroundColor: '#f8f9fa',
                borderTop: '1px solid #e9ecef',
                padding: '1.5rem 2rem',
                borderRadius: '0 0 12px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '1rem'
              }}
            >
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
                disabled={loading || !formData.id_cuenta_origen || !formData.id_cuenta_destino}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Procesando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-left-right me-1"></i>
                    Realizar Transferencia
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

export default TransferirFondos;
