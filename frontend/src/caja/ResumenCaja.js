import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';

// Funciones auxiliares para tipos de cuenta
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

const ResumenCaja = ({ empresa, cuentas }) => {
  const [resumen, setResumen] = useState(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarResumen();
  }, [empresa, fechaSeleccionada]);

  const cargarResumen = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/caja/resumen/empresa/${empresa.id}?fecha=${fechaSeleccionada}`)
      );
      const data = await res.json();
      setResumen(data);
    } catch (error) {
      console.error('Error al cargar resumen:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center p-4">Cargando resumen...</div>;
  if (!resumen) return <div className="text-center p-4">Error al cargar datos</div>;

  const efectivoTotal = resumen.efectivoTotal || 0;
  const saldosCuentas = resumen.cuentas || {};
  const ingresosHoy = resumen.movimientosHoy?.ingresos || 0;
  const gastosHoy = resumen.movimientosHoy?.gastos || 0;
  const balanceHoy = ingresosHoy - gastosHoy;

  return (
    <div className="resumen-caja">
      <div className="row mb-4">
        <div className="col-md-6">
          <h4 className="text-dark mb-3">
            <i className="bi bi-calendar-day me-2"></i>
            Resumen del día
          </h4>
          <input
            type="date"
            className="form-control mb-3"
            value={fechaSeleccionada}
            onChange={(e) => setFechaSeleccionada(e.target.value)}
            style={{ maxWidth: '200px' }}
          />
        </div>
      </div>

      {/* Tarjetas de resumen principales */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card resumen-card bg-success text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Efectivo Total</h6>
                  <h3 className="mb-0">${efectivoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h3>
                  <small>Caja chica + Caja fuerte</small>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-cash-stack display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card resumen-card bg-warning text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Préstamos Activos</h6>
                  <h3 className="mb-0">${saldosCuentas.prestamos?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}</h3>
                  <small>Capital en préstamos</small>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-handshake display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card resumen-card bg-info text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Banco</h6>
                  <h3 className="mb-0">${saldosCuentas.banco?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}</h3>
                  <small>Dinero en banco</small>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-bank display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card resumen-card bg-primary text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Utilidades</h6>
                  <h3 className="mb-0">${saldosCuentas.utilidades?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}</h3>
                  <small>Ganancias acumuladas</small>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-graph-up-arrow display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de movimientos del día */}
      <div className="row mb-4">
        <div className="col-lg-4 col-md-6 mb-3">
          <div className="card resumen-card bg-success text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Ingresos Hoy</h6>
                  <h3 className="mb-0">${ingresosHoy.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h3>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-arrow-up-circle display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 col-md-6 mb-3">
          <div className="card resumen-card bg-danger text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Gastos Hoy</h6>
                  <h3 className="mb-0">${gastosHoy.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h3>
                </div>
                <div className="resumen-icon">
                  <i className="bi bi-arrow-down-circle display-6"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 col-md-6 mb-3">
          <div className={`card resumen-card text-white shadow-sm ${balanceHoy >= 0 ? 'bg-info' : 'bg-warning'}`}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Balance Hoy</h6>
                  <h3 className="mb-0">${balanceHoy.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h3>
                </div>
                <div className="resumen-icon">
                  <i className={`bi ${balanceHoy >= 0 ? 'bi-graph-up' : 'bi-graph-down'} display-6`}></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detalle de cuentas y conceptos */}
      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-wallet2 me-2"></i>
                Detalle de Cuentas
              </h5>
            </div>
            <div className="card-body">
              {resumen.todasLasCuentas?.length === 0 ? (
                <p className="text-muted">No hay cuentas configuradas</p>
              ) : (
                <div className="cuentas-lista">
                  {resumen.todasLasCuentas?.map(cuenta => (
                    <div key={cuenta.id} className="cuenta-item d-flex justify-content-between align-items-center py-2 border-bottom">
                      <div>
                        <strong>{cuenta.nombre}</strong>
                        <small className="d-block text-muted">
                          <span className={`badge bg-${getColorByCuenta(cuenta.tipo)} me-1`}>
                            {getTipoNombre(cuenta.tipo)}
                          </span>
                        </small>
                      </div>
                      <div className="text-end">
                        <span className={`badge ${parseFloat(cuenta.saldo) >= 0 ? 'bg-success' : 'bg-danger'}`}>
                          ${parseFloat(cuenta.saldo).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-bar-chart me-2"></i>
                Conceptos (últimos 7 días)
              </h5>
            </div>
            <div className="card-body">
              {resumen.conceptos?.length === 0 ? (
                <p className="text-muted">No hay movimientos en los últimos 7 días</p>
              ) : (
                <div className="conceptos-lista">
                  {resumen.conceptos?.slice(0, 8).map((concepto, index) => (
                    <div key={index} className="concepto-item d-flex justify-content-between align-items-center py-2 border-bottom">
                      <div>
                        <strong>{concepto.concepto}</strong>
                        <small className="d-block text-muted">
                          {concepto.cantidad} movimiento{concepto.cantidad > 1 ? 's' : ''}
                        </small>
                      </div>
                      <div className="text-end">
                        <span className={`badge ${concepto.tipo === 'ingreso' ? 'bg-success' : 'bg-danger'}`}>
                          ${parseFloat(concepto.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumenCaja;
