import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';

const MovimientosCaja = ({ empresa, cuentas }) => {
  const [movimientos, setMovimientos] = useState([]);
  const [filtros, setFiltros] = useState({
    fecha_inicio: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    fecha_fin: new Date().toISOString().split('T')[0],
    tipo: '',
    id_cuenta: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarMovimientos();
  }, [empresa, filtros]);

  const cargarMovimientos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const res = await fetch(
        buildApiUrl(`/api/caja/movimientos/empresa/${empresa.id}?${params}`)
      );
      const data = await res.json();
      setMovimientos(data);
    } catch (error) {
      console.error('Error al cargar movimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_inicio: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      fecha_fin: new Date().toISOString().split('T')[0],
      tipo: '',
      id_cuenta: ''
    });
  };

  const exportarCSV = () => {
    if (movimientos.length === 0) return;
    
    const headers = ['Fecha', 'Tipo', 'Cuenta', 'Concepto', 'Monto', 'Referencia', 'Descripción'];
    const csvContent = [
      headers.join(','),
      ...movimientos.map(mov => [
        new Date(mov.fecha).toLocaleDateString('es-MX'),
        mov.tipo === 'ingreso' ? 'Ingreso' : 
        mov.tipo === 'gasto' ? 'Gasto' : 
        'Transferencia',
        mov.cuenta_nombre,
        `"${mov.concepto}"`,
        mov.monto,
        mov.referencia || '',
        `"${mov.descripcion || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movimientos_caja_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalIngresos = movimientos
    .filter(m => m.tipo === 'ingreso')
    .reduce((sum, m) => sum + parseFloat(m.monto), 0);

  const totalGastos = movimientos
    .filter(m => m.tipo === 'gasto')
    .reduce((sum, m) => sum + parseFloat(m.monto), 0);

  const totalTransferencias = movimientos
    .filter(m => m.tipo === 'transferencia')
    .reduce((sum, m) => sum + parseFloat(m.monto), 0);

  return (
    <div className="movimientos-caja">
      {/* Filtros */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            <i className="bi bi-funnel me-2"></i>
            Filtros
          </h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3 mb-3">
              <label className="form-label">Fecha inicio</label>
              <input
                type="date"
                name="fecha_inicio"
                className="form-control"
                value={filtros.fecha_inicio}
                onChange={handleFiltroChange}
              />
            </div>
            <div className="col-md-3 mb-3">
              <label className="form-label">Fecha fin</label>
              <input
                type="date"
                name="fecha_fin"
                className="form-control"
                value={filtros.fecha_fin}
                onChange={handleFiltroChange}
              />
            </div>
            <div className="col-md-3 mb-3">
              <label className="form-label">Tipo</label>
              <select
                name="tipo"
                className="form-select"
                value={filtros.tipo}
                onChange={handleFiltroChange}
              >
                <option value="">Todos</option>
                <option value="ingreso">Ingresos</option>
                <option value="gasto">Gastos</option>
                <option value="transferencia">Transferencias</option>
              </select>
            </div>
            <div className="col-md-3 mb-3">
              <label className="form-label">Cuenta</label>
              <select
                name="id_cuenta"
                className="form-select"
                value={filtros.id_cuenta}
                onChange={handleFiltroChange}
              >
                <option value="">Todas</option>
                {cuentas.map(cuenta => (
                  <option key={cuenta.id} value={cuenta.id}>
                    {cuenta.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={limpiarFiltros}
            >
              <i className="fas fa-times me-1"></i>
              Limpiar
            </button>
            <button
              className="btn btn-success btn-sm"
              onClick={exportarCSV}
              disabled={movimientos.length === 0}
            >
              <i className="fas fa-download me-1"></i>
              Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {/* Resumen de totales */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body text-center">
              <h6>Total Ingresos</h6>
              <h4>${totalIngresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-danger text-white">
            <div className="card-body text-center">
              <h6>Total Gastos</h6>
              <h4>${totalGastos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body text-center">
              <h6>Transferencias</h6>
              <h4>${totalTransferencias.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className={`card text-white ${(totalIngresos - totalGastos) >= 0 ? 'bg-info' : 'bg-secondary'}`}>
            <div className="card-body text-center">
              <h6>Balance</h6>
              <h4>${(totalIngresos - totalGastos).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de movimientos */}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="fas fa-list me-2"></i>
            Movimientos ({movimientos.length})
          </h5>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center p-4">Cargando movimientos...</div>
          ) : movimientos.length === 0 ? (
            <div className="text-center p-4 text-muted">
              No se encontraron movimientos con los filtros aplicados
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Cuenta</th>
                    <th>Concepto</th>
                    <th>Monto</th>
                    <th>Referencia</th>
                    <th>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.map(movimiento => (
                    <tr key={movimiento.id}>
                      <td>
                        {new Date(movimiento.fecha).toLocaleDateString('es-MX', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td>
                        <span className={`badge ${
                          movimiento.tipo === 'ingreso' ? 'bg-success' : 
                          movimiento.tipo === 'gasto' ? 'bg-danger' : 
                          'bg-warning'
                        }`}>
                          {movimiento.tipo === 'ingreso' ? 'Ingreso' : 
                           movimiento.tipo === 'gasto' ? 'Gasto' : 
                           'Transferencia'}
                        </span>
                      </td>
                      <td>{movimiento.cuenta_nombre}</td>
                      <td>{movimiento.concepto}</td>
                      <td className={`fw-bold ${
                        movimiento.tipo === 'ingreso' ? 'text-success' : 
                        movimiento.tipo === 'gasto' ? 'text-danger' : 
                        'text-warning'
                      }`}>
                        {movimiento.tipo === 'ingreso' ? '+' : 
                         movimiento.tipo === 'gasto' ? '-' : 
                         '~'}${parseFloat(movimiento.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td>{movimiento.referencia || '-'}</td>
                      <td>
                        {movimiento.descripcion ? (
                          <span 
                            title={movimiento.descripcion}
                            style={{ cursor: 'help' }}
                          >
                            {movimiento.descripcion.length > 30 
                              ? movimiento.descripcion.substring(0, 30) + '...' 
                              : movimiento.descripcion
                            }
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovimientosCaja;
