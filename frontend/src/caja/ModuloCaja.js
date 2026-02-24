import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';
import './ModuloCaja.css';
import ResumenCaja from './ResumenCaja';
import Cuentas from './Cuentas';
import MovimientosCaja from './MovimientosCaja';
import NuevoMovimiento from './NuevoMovimiento';
import TransferirFondos from './TransferirFondos';

const ModuloCaja = ({ empresa, usuario }) => {
  const [vistaActual, setVistaActual] = useState('resumen');
  const [showNuevoMovimiento, setShowNuevoMovimiento] = useState(false);
  const [showTransferencia, setShowTransferencia] = useState(false);
  const [cuentas, setCuentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarCuentas();
  }, [empresa]);

  const cargarCuentas = async () => {
    try {
      const res = await fetch(buildApiUrl(`/api/caja/cuentas/empresa/${empresa.id}`));
      const data = await res.json();
      setCuentas(data);
    } catch (error) {
      console.error('Error al cargar cuentas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMovimientoCreado = () => {
    setShowNuevoMovimiento(false);
    cargarCuentas(); // Recargar para actualizar saldos
    setMensaje('Movimiento registrado correctamente');
    setTimeout(() => setMensaje(''), 3000);
  };

  const handleTransferenciaExitosa = (detalle) => {
    setShowTransferencia(false);
    cargarCuentas(); // Recargar para actualizar saldos
    setMensaje(detalle);
    setTimeout(() => setMensaje(''), 5000);
  };

  if (loading) return <div className="caja-loading">Cargando módulo de caja...</div>;

  return (
    <div className="modulo-caja">
      <div className="caja-header">
        <div className="caja-title-section">
          <h2 className="caja-titulo d-flex align-items-center">
            <span className="caja-icon">
              <i className="bi bi-cash-stack"></i>
            </span>
            Gestión de Caja
          </h2>
          <p className="caja-subtitulo">Control de movimientos y saldos</p>
        </div>
        <div className="caja-acciones">
          <button 
            className="btn btn-info d-flex align-items-center me-2"
            onClick={() => setShowTransferencia(true)}
          >
            <i className="bi bi-arrow-left-right me-2"></i>
            Transferir Fondos
          </button>
          <button 
            className="btn btn-success d-flex align-items-center"
            onClick={() => setShowNuevoMovimiento(true)}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Nuevo Movimiento
          </button>
        </div>
      </div>

      <div className="caja-nav btn-group mb-3" role="group">
        <button 
          className={`btn btn-outline-primary ${vistaActual === 'resumen' ? 'active' : ''}`}
          onClick={() => setVistaActual('resumen')}
        >
          <i className="bi bi-pie-chart me-2"></i>
          Resumen
        </button>
        <button 
          className={`btn btn-outline-primary ${vistaActual === 'movimientos' ? 'active' : ''}`}
          onClick={() => setVistaActual('movimientos')}
        >
          <i className="bi bi-list-ul me-2"></i>
          Movimientos
        </button>
        <button 
          className={`btn btn-outline-primary ${vistaActual === 'cuentas' ? 'active' : ''}`}
          onClick={() => setVistaActual('cuentas')}
        >
          <i className="bi bi-wallet2 me-2"></i>
          Cuentas
        </button>
      </div>

      {/* Mensaje de éxito/confirmación */}
      {mensaje && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle me-2"></i>
          {mensaje}
          <button type="button" className="btn-close" onClick={() => setMensaje('')}></button>
        </div>
      )}

      <div className="caja-contenido">
        {vistaActual === 'resumen' && (
          <ResumenCaja empresa={empresa} cuentas={cuentas} />
        )}
        {vistaActual === 'movimientos' && (
          <MovimientosCaja empresa={empresa} cuentas={cuentas} />
        )}
        {vistaActual === 'cuentas' && (
          <Cuentas 
            empresa={empresa} 
            cuentas={cuentas} 
            onCuentasActualizadas={cargarCuentas} 
          />
        )}
      </div>

      {showNuevoMovimiento && (
        <NuevoMovimiento
          empresa={empresa}
          cuentas={cuentas}
          usuario={usuario}
          onClose={() => setShowNuevoMovimiento(false)}
          onMovimientoCreado={handleMovimientoCreado}
        />
      )}
      
      {showTransferencia && (
        <TransferirFondos
          empresa={empresa}
          cuentas={cuentas}
          usuario={usuario}
          onClose={() => setShowTransferencia(false)}
          onTransferenciaExitosa={handleTransferenciaExitosa}
        />
      )}
    </div>
  );
};

export default ModuloCaja;
