import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';
import ModalPagos from './ModalPagos';
import './DetallePrestamo.css';

// Modal de confirmación reutilizable
function ConfirmModal({ show, onConfirm, onCancel, mensaje }) {
  if (!show) return null;
  return (
    <div className="modal">
      <div className="modal-content">
        <h3>Confirmar acción</h3>
        <p>{mensaje}</p>
        <div className="form-actions">
          <button onClick={onCancel}>Cancelar</button>
          <button onClick={onConfirm}>Confirmar</button>
        </div>
      </div>
    </div>
  );
}

const DetallePrestamo = ({ prestamo, empresa, usuario, onVolver, onActualizar }) => {
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [showRefrendarModal, setShowRefrendarModal] = useState(false);
  const [confirmarEstado, setConfirmarEstado] = useState({ mostrar: false, estado: '', mensaje: '' });
  // Estado para saldo y pagado
  const [saldoInfo, setSaldoInfo] = useState({ saldo_actual: null, pagado: null });

  useEffect(() => {
    // Obtener saldo actual del préstamo
    const fetchSaldo = async () => {
      try {
        const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/saldo`));
        if (response.ok) {
          const data = await response.json();
          setSaldoInfo({ saldo_actual: data.saldo_actual, pagado: data.pagado });
        }
      } catch (err) {
        setSaldoInfo({ saldo_actual: null, pagado: null });
      }
    };
    if (prestamo && prestamo.id) fetchSaldo();
  }, [prestamo]);

  const handlePagoExitoso = () => {
    // Actualizar saldo después de un pago exitoso
    const fetchSaldo = async () => {
      try {
        const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/saldo`));
        if (response.ok) {
          const data = await response.json();
          setSaldoInfo({ saldo_actual: data.saldo_actual, pagado: data.pagado });
        }
      } catch (err) {
        console.error('Error al actualizar saldo:', err);
      }
    };
    fetchSaldo();
    onActualizar();
  };

  const handleRefrendo = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/refrendar`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          observaciones: 'Refrendo procesado',
          usuario: usuario.usuario
        })
      });

      if (response.ok) {
        alert('Préstamo refrendado exitosamente');
        setShowRefrendarModal(false);
        onActualizar();
        onVolver();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error al refrendar:', error);
      alert('Error al refrendar préstamo');
    }
  };

  const handleCambiarEstado = async (nuevoEstado) => {
    setConfirmarEstado({
      mostrar: true,
      estado: nuevoEstado,
      mensaje: `¿Está seguro de cambiar el estado a "${nuevoEstado}"?`
    });
  };

  const confirmarCambioEstado = async () => {
    const nuevoEstado = confirmarEstado.estado;
    setConfirmarEstado({ mostrar: false, estado: '', mensaje: '' });
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/estado`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          estado: nuevoEstado,
          motivo: `Cambio de estado a ${nuevoEstado}`,
          usuario: usuario.usuario
        })
      });

      if (response.ok) {
        alert('Estado actualizado exitosamente');
        onActualizar();
        onVolver();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar estado');
    }
  };

  const getDiasVencimiento = () => {
    const hoy = new Date();
    const vencimiento = new Date(prestamo.fecha_vencimiento);
    const diffTime = vencimiento - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `Vencido hace ${Math.abs(diffDays)} días`;
    } else if (diffDays === 0) {
      return 'Vence hoy';
    } else {
      return `Vence en ${diffDays} días`;
    }
  };

  const getEstadoColor = (estado) => {
    const colors = {
      vigente: '#28a745',
      pagado: '#007bff',
      perdido: '#dc3545',
      vendido: '#ffc107'
    };
    return colors[estado] || '#6c757d';
  };

  return (
    <div className="detalle-prestamo">
      <div className="prestamo-header">
        <div className="header-left">
          <button className="btn-volver" onClick={onVolver}>
            ← Volver
          </button>
          <h2>Detalle de la boleta - {prestamo.folio}</h2>
        </div>
        <div className="estado-info">
          <span 
            className="estado-badge"
            style={{ backgroundColor: getEstadoColor(prestamo.estado) }}
          >
            {prestamo.estado.toUpperCase()}
          </span>
          {prestamo.estado === 'vigente' && (
            <span className="dias-info">{getDiasVencimiento()}</span>
          )}
        </div>
      </div>

      <div className="prestamo-info">
        <div className="info-section">
          <h3>Información del Cliente</h3>
          <div className="info-field">
            <span className="info-label">Nombre:</span>
            <span className="info-value">
              {prestamo.nombres} {prestamo.apellidoPaterno} {prestamo.apellidoMaterno}
            </span>
          </div>
        </div>

        <div className="info-section">
          <h3>Información de la boleta</h3>
          <div className="info-field">
            <span className="info-label">Folio:</span>
            <span className="info-value">{prestamo.folio}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Fecha emisión:</span>
            <span className="info-value">{new Date(prestamo.fecha_emision).toLocaleDateString('es-MX')}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Fecha vencimiento:</span>
            <span className="info-value">{new Date(prestamo.fecha_vencimiento).toLocaleDateString('es-MX')}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Fecha comercialización:</span>
            <span className="info-value">{new Date(prestamo.fecha_comercializacion).toLocaleDateString('es-MX')}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Plazo:</span>
            <span className="info-value">{prestamo.plazo_nombre}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Ubicación:</span>
            <span className="info-value">{prestamo.ubicacion_nombre}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Categoría:</span>
            <span className="info-value">{prestamo.categoria_nombre}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Veces refrendado:</span>
            <span className="info-value">{prestamo.veces_refrendado}</span>
          </div>
        </div>

        <div className="info-section">
          <h3>Artículo</h3>
          <div className="info-field">
            <span className="info-label">Descripción:</span>
            <span className="info-value">{prestamo.descripcion_articulo}</span>
          </div>
          {prestamo.foto_articulo && (
            <div className="info-field">
              <span className="info-label">Foto:</span>
              <img 
                src={prestamo.foto_articulo} 
                alt="Artículo" 
                style={{ maxWidth: '200px', maxHeight: '200px' }}
              />
            </div>
          )}
        </div>

        <div className="info-section">
          <h3>Montos</h3>
          <div className="info-field">
            <span className="info-label">Precio del artículo:</span>
            <span className="info-value">${prestamo.precio_articulo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Avalúo:</span>
            <span className="info-value">${prestamo.avaluo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Intereses:</span>
            <span className="info-value">${prestamo.intereses.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Almacenaje:</span>
            <span className="info-value">${prestamo.almacenaje.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field">
            <span className="info-label">IVA:</span>
            <span className="info-value">${prestamo.iva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field">
            <span className="info-label">Refrendo:</span>
            <span className="info-value">${prestamo.refrendo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="info-field total-field">
            <span className="info-label">TOTAL:</span>
            <span className="info-value">${prestamo.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
          </div>
          {/* Mostrar pagado y saldo actual */}
          {saldoInfo.pagado !== null && (
            <div className="info-field">
              <span className="info-label">Total pagado:</span>
              <span className="info-value">${saldoInfo.pagado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          {saldoInfo.saldo_actual !== null && (
            <div className="info-field">
              <span className="info-label">Saldo actual:</span>
              <span className="info-value">${saldoInfo.saldo_actual.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
        </div>
      </div>

      {prestamo.observaciones && (
        <div className="info-section">
          <h3>Observaciones</h3>
          <p>{prestamo.observaciones}</p>
        </div>
      )}

      {/* Acciones - Botones de PDF siempre visibles */}
      <div className="prestamo-actions">
        <div className="pdf-actions">
          <h4>📄 Documentos</h4>
          <div className="pdf-buttons">
            <button 
              className="btn btn-pdf"
              onClick={() => window.open(buildApiUrl(`/api/pdf/prestamo/${prestamo.id}/boleta/preview`), '_blank')}
            >
              📄 Ver Boleta
            </button>
            <button 
              className="btn btn-pdf"
              onClick={() => window.open(buildApiUrl(`/api/pdf/producto/${prestamo.id_producto}/ticket/preview`), '_blank')}
            >
              🎫 Ver Ticket
            </button>
            <a 
              className="btn btn-download"
              href={buildApiUrl(`/api/pdf/prestamo/${prestamo.id}/boleta/descargar`)}
              download
            >
              💾 Descargar Boleta
            </a>
            <a 
              className="btn btn-download"
              href={buildApiUrl(`/api/pdf/producto/${prestamo.id_producto}/ticket`)}
              download
            >
              💾 Descargar Ticket
            </a>
          </div>
        </div>
        
        {/* Acciones de estado solo para préstamos vigentes */}
        {prestamo.estado === 'vigente' && (
          <div className="status-actions">
            <h4>⚙️ Acciones</h4>
            <div className="status-buttons">
              <button 
                className="btn btn-pagar"
                onClick={() => setShowPagoModal(true)}
              >
                💰 Pagar
              </button>
              <button 
                className="btn btn-refrendar"
                onClick={() => setShowRefrendarModal(true)}
              >
                📄 Refrendar
              </button>
              <button 
                className="btn btn-perdido"
                onClick={() => handleCambiarEstado('perdido')}
              >
                ❌ Marcar como Perdido
              </button>
              <button 
                className="btn btn-vendido"
                onClick={() => handleCambiarEstado('vendido')}
              >
                🏪 Marcar como Vendido
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nuevo Modal de Pagos */}
      <ModalPagos
        show={showPagoModal}
        prestamo={prestamo}
        usuario={usuario}
        onClose={() => setShowPagoModal(false)}
        onPagoExitoso={handlePagoExitoso}
      />

      {/* Modal de Refrendo */}
      {showRefrendarModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Confirmar Refrendo</h3>
            <p>¿Está seguro de que desea refrendar este préstamo?</p>
            <p>Monto del refrendo: <strong>${prestamo.refrendo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong></p>
            <div className="form-actions">
              <button onClick={() => setShowRefrendarModal(false)}>Cancelar</button>
              <button onClick={handleRefrendo}>Confirmar Refrendo</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={confirmarEstado.mostrar}
        mensaje={confirmarEstado.mensaje}
        onCancel={() => setConfirmarEstado({ mostrar: false, estado: '', mensaje: '' })}
        onConfirm={confirmarCambioEstado}
      />
    </div>
  );
};

export default DetallePrestamo;
