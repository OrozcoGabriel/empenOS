import React from 'react';

const AlertasVencimiento = ({ alertas, onVerPrestamo }) => {
  if (alertas.length === 0) return null;

  return (
    <div className="alertas-vencimiento">
      <h3>Préstamos que vencen hoy ({alertas.length})</h3>
      <div className="alertas-list">
        {alertas.map(prestamo => (
          <div key={prestamo.id} className="alerta-item">
            <div className="alerta-info">
              <div className="alerta-folio">Folio: {prestamo.folio}</div>
              <div className="alerta-cliente">
                {prestamo.nombres} {prestamo.apellidoPaterno} {prestamo.apellidoMaterno}
                {prestamo.telPrincipal && ` - ${prestamo.telPrincipal}`}
              </div>
              <div className="alerta-descripcion">{prestamo.descripcion_articulo}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
              <div className="alerta-monto">
                ${prestamo.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </div>
              <button 
                className="btn btn-sm btn-outline-primary d-flex align-items-center"
                onClick={() => onVerPrestamo(prestamo)}
              >
                <i className="bi bi-eye me-1"></i>
                Ver Detalle
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertasVencimiento;
