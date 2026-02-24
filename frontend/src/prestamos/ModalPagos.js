import React, { useState, useEffect } from 'react';
import './ModalPagos.css';
import { buildApiUrl } from '../config/api';

const ModalPagos = ({ 
  show, 
  prestamo, 
  usuario, 
  onClose, 
  onPagoExitoso 
}) => {
  const [tipoPago, setTipoPago] = useState('');
  const [montoParcial, setMontoParcial] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [liquidacionInfo, setLiquidacionInfo] = useState(null);
  const [desgloseDeuda, setDesgloseDeuda] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorPago, setErrorPago] = useState(null);

  // Función auxiliar para formatear montos de forma segura
  const formatMoney = (value) => {
    const num = parseFloat(value) || 0;
    return num.toLocaleString('es-MX', { minimumFractionDigits: 2 });
  };

  useEffect(() => {
    if (show && prestamo) {
      // Obtener información de liquidación
      const fetchLiquidacion = async () => {
        try {
          const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/liquidacion`));
          if (response.ok) {
            const data = await response.json();
            console.log('Datos de liquidación recibidos:', data);
            setLiquidacionInfo(data);
          } else {
            console.error('Error en la respuesta del servidor:', response.status);
            const errorText = await response.text();
            console.error('Respuesta del servidor:', errorText);
            setLiquidacionInfo({
              montoLiquidacion: 0,
              prestamo: 0,
              intereses: 0,
              almacenaje: 0,
              iva: 0,
              subtotal: 0,
              historialPagos: { totalPagado: 0, numeroPagos: 0, nota: "" },
              diasTranscurridos: 0,
              mitadPlazo: 0
            });
          }
        } catch (error) {
          console.error('Error al obtener datos de liquidación:', error);
          setLiquidacionInfo({
            montoLiquidacion: 0,
            prestamo: 0,
            intereses: 0,
            almacenaje: 0,
            iva: 0,
            subtotal: 0,
            historialPagos: { totalPagado: 0, numeroPagos: 0, nota: "" },
            diasTranscurridos: 0,
            mitadPlazo: 0
          });
        }
      };

      // Obtener desglose de deuda para pagos parciales
      const fetchDesgloseDeuda = async () => {
        try {
          const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/desglose-deuda`));
          if (response.ok) {
            const data = await response.json();
            console.log('Desglose de deuda recibido:', data);
            setDesgloseDeuda(data);
          } else {
            console.error('Error al obtener desglose de deuda:', response.status);
          }
        } catch (error) {
          console.error('Error al obtener desglose de deuda:', error);
        }
      };

      fetchLiquidacion();
      fetchDesgloseDeuda();
    }
  }, [show, prestamo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorPago(null);

    try {
      let monto;
      let tipo;

      if (tipoPago === 'liquidar') {
        monto = liquidacionInfo?.montoLiquidacion || 0;
        tipo = 'pago_total';
      } else {
        monto = parseFloat(montoParcial);
        tipo = 'pago_parcial';
      }

      const response = await fetch(buildApiUrl(`/api/prestamos/${prestamo.id}/pagar`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          monto,
          tipo,
          observaciones,
          usuario: usuario.usuario
        })
      });

      const result = await response.json();

      if (response.ok) {
        // Mostrar información detallada del pago exitoso
        let mensaje = 'Pago registrado exitosamente';
        if (result.desglose) {
          if (tipo === 'pago_parcial') {
            mensaje = `Pago parcial aplicado exitosamente:
• Monto recibido: $${formatMoney(result.desglose.montoRecibido)}
• Aplicado a intereses: $${formatMoney(result.desglose.distribucion.pagoIntereses)}
• Aplicado a capital: $${formatMoney(result.desglose.distribucion.pagoCapital)}
• Nuevo capital: $${formatMoney(result.desglose.capital.nuevo)}
• Nueva fecha de vencimiento: ${result.desglose.fechas.nueva}`;
          }
        }
        alert(mensaje);
        onPagoExitoso();
        handleClose();
      } else {
        // Manejar errores de validación (como monto insuficiente)
        if (result.desglose && result.desglose.pagoMinimo) {
          setErrorPago({
            tipo: 'monto_insuficiente',
            data: result
          });
        } else {
          alert(`Error: ${result.error || 'Error desconocido'}`);
        }
      }
    } catch (error) {
      console.error('Error al procesar pago:', error);
      alert('Error al procesar pago');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTipoPago('');
    setMontoParcial('');
    setObservaciones('');
    setLiquidacionInfo(null);
    setDesgloseDeuda(null);
    setErrorPago(null);
    onClose();
  };

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-pagos">
        <div className="modal-header">
          <h3>Opciones de Pago</h3>
          <button className="close-btn" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">
          {!tipoPago ? (
            // Selector de tipo de pago
            <div className="tipo-pago-selector">
              <h4>¿Qué tipo de pago desea realizar?</h4>
              
              <div className="opciones-pago">
                <div 
                  className="opcion-pago pago-parcial"
                  onClick={() => setTipoPago('parcial')}
                >
                  <div className="icono">💰</div>
                  <h5>Pago Parcial</h5>
                  <p>Realizar un abono al préstamo</p>
                </div>

                <div 
                  className="opcion-pago liquidar"
                  onClick={() => setTipoPago('liquidar')}
                >
                  <div className="icono">✅</div>
                  <h5>Liquidar</h5>
                  <p>Pagar el total y recuperar la prenda</p>
                  {liquidacionInfo && liquidacionInfo.montoLiquidacion !== null && (
                    <div className="monto-liquidacion">
                      <strong>${formatMoney(liquidacionInfo.montoLiquidacion)}</strong>
                    </div>
                  )}
                  {liquidacionInfo && liquidacionInfo.montoLiquidacion === null && (
                    <div className="monto-liquidacion">
                      <strong>Calculando...</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Formulario de pago
            <form onSubmit={handleSubmit}>
              <div className="resumen-pago">
                {tipoPago === 'liquidar' ? (
                  <div className="liquidacion-detalle">
                    <h4>📋 Detalle de Liquidación</h4>
                    {liquidacionInfo && liquidacionInfo.montoLiquidacion !== null ? (
                      <div className="desglose">
                        <div className="desglose-item">
                          <span>Capital (préstamo):</span>
                          <span>${formatMoney(liquidacionInfo.prestamo)}</span>
                        </div>
                        <div className="desglose-item">
                          <span>Intereses ({liquidacionInfo.diasTranscurridos || 0} días):</span>
                          <span>${formatMoney(liquidacionInfo.intereses)}</span>
                        </div>
                        <div className="desglose-item">
                          <span>Almacenaje:</span>
                          <span>${formatMoney(liquidacionInfo.almacenaje)}</span>
                        </div>
                        <div className="desglose-item">
                          <span>IVA:</span>
                          <span>${formatMoney(liquidacionInfo.iva)}</span>
                        </div>
                        <div className="desglose-separator"></div>
                        <div className="desglose-item subtotal">
                          <span>Subtotal:</span>
                          <span>${formatMoney(liquidacionInfo.subtotal)}</span>
                        </div>
                        {liquidacionInfo.historialPagos?.totalPagado > 0 && (
                          <div className="desglose-item pagado">
                            <span>Menos: Pagado anteriormente:</span>
                            <span>-${formatMoney(liquidacionInfo.historialPagos.totalPagado)}</span>
                          </div>
                        )}
                        <div className="desglose-separator"></div>
                        <div className="desglose-item total">
                          <span><strong>TOTAL A PAGAR:</strong></span>
                          <span><strong>${formatMoney(liquidacionInfo.montoLiquidacion)}</strong></span>
                        </div>
                      </div>
                    ) : (
                      <div className="loading-message">
                        <p>Calculando datos de liquidación...</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="pago-parcial-form">
                    <h4>💰 Pago Parcial</h4>
                    
                    {desgloseDeuda && (
                      <div className="desglose-deuda">
                        <div className="info-prestamo">
                          <h5>📋 Información del Préstamo</h5>
                          <div className="info-grid">
                            <div className="info-item">
                              <span>Folio:</span>
                              <span><strong>{desgloseDeuda.prestamo.folio}</strong></span>
                            </div>
                            <div className="info-item">
                              <span>Días transcurridos:</span>
                              <span>{desgloseDeuda.prestamo.diasTranscurridos} de {desgloseDeuda.prestamo.diasPlazo}</span>
                            </div>
                            <div className="info-item">
                              <span>Fecha de vencimiento:</span>
                              <span>{new Date(desgloseDeuda.prestamo.fechaVencimiento).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="desglose-actual">
                          <h5>💰 Desglose de Deuda (hasta hoy)</h5>
                          <div className="desglose">
                            <div className="desglose-item">
                              <span>Capital actual:</span>
                              <span>${formatMoney(desgloseDeuda.desglose.capitalActual)}</span>
                            </div>
                            <div className="desglose-item">
                              <span>Intereses generados:</span>
                              <span>${formatMoney(desgloseDeuda.desglose.interesesGenerados)}</span>
                            </div>
                            <div className="desglose-item">
                              <span>Almacenaje:</span>
                              <span>${formatMoney(desgloseDeuda.desglose.almacenaje)}</span>
                            </div>
                            <div className="desglose-item">
                              <span>IVA:</span>
                              <span>${formatMoney(desgloseDeuda.desglose.iva)}</span>
                            </div>
                            <div className="desglose-separator"></div>
                            <div className="desglose-item total-intereses">
                              <span><strong>Total intereses:</strong></span>
                              <span><strong>${formatMoney(desgloseDeuda.desglose.totalIntereses)}</strong></span>
                            </div>
                            <div className="desglose-item total-liquidar">
                              <span><strong>Total para liquidar:</strong></span>
                              <span><strong>${formatMoney(desgloseDeuda.desglose.totalParaLiquidar)}</strong></span>
                            </div>
                          </div>
                        </div>

                        <div className="pago-minimo-info">
                          <div className="alert alert-info">
                            <h6>💡 Información importante:</h6>
                            <p>
                              <strong>Pago mínimo requerido: ${formatMoney(desgloseDeuda.pagoMinimo)}</strong>
                            </p>
                            <p className="small-text">
                              Este monto corresponde a los intereses generados hasta la fecha. 
                              Cualquier cantidad superior se aplicará como abono al capital.
                            </p>
                          </div>
                        </div>

                        {desgloseDeuda.historialPagos?.totalPagado > 0 && (
                          <div className="pagos-anteriores">
                            <div className="desglose-item pagado">
                              <span>Total pagado anteriormente:</span>
                              <span>${formatMoney(desgloseDeuda.historialPagos.totalPagado)}</span>
                            </div>
                            <div className="desglose-item info">
                              <span className="nota-info">{desgloseDeuda.historialPagos.nota}</span>
                            </div>
                            <div className="desglose-item info">
                              <span>Número de pagos realizados:</span>
                              <span>{desgloseDeuda.historialPagos.numeroPagos}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="form-group">
                      <label>Monto del abono:</label>
                      <div className="input-group">
                        <span className="currency">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min={desgloseDeuda ? desgloseDeuda.pagoMinimo : "0.01"}
                          value={montoParcial}
                          onChange={(e) => {
                            setMontoParcial(e.target.value);
                            setErrorPago(null); // Limpiar error al cambiar monto
                          }}
                          placeholder={desgloseDeuda ? `Mínimo: ${formatMoney(desgloseDeuda.pagoMinimo)}` : "0.00"}
                          required
                          autoFocus
                        />
                      </div>
                      {desgloseDeuda && montoParcial && parseFloat(montoParcial) >= desgloseDeuda.pagoMinimo && (
                        <div className="distribucion-pago">
                          <small>
                            <strong>Distribución:</strong> 
                            ${formatMoney(desgloseDeuda.pagoMinimo)} a intereses, 
                            ${formatMoney(Math.max(0, parseFloat(montoParcial) - desgloseDeuda.pagoMinimo))} a capital
                          </small>
                        </div>
                      )}
                    </div>

                    {errorPago && errorPago.tipo === 'monto_insuficiente' && (
                      <div className="alert alert-danger">
                        <h6>⚠️ Monto insuficiente</h6>
                        <p>{errorPago.data.mensaje}</p>
                        <div className="error-desglose">
                          <div className="error-item">
                            <span>Monto recibido:</span>
                            <span>${formatMoney(errorPago.data.desglose.montoRecibido)}</span>
                          </div>
                          <div className="error-item">
                            <span>Pago mínimo:</span>
                            <span>${formatMoney(errorPago.data.desglose.pagoMinimo)}</span>
                          </div>
                          <div className="error-item error">
                            <span><strong>Faltante:</strong></span>
                            <span><strong>${formatMoney(errorPago.data.desglose.faltante)}</strong></span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label>Observaciones (opcional):</label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Agregar comentarios sobre el pago..."
                    rows="3"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={() => setTipoPago('')}
                >
                  ← Volver
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={
                    loading || 
                    (tipoPago === 'parcial' && (!montoParcial || (desgloseDeuda && parseFloat(montoParcial) < desgloseDeuda.pagoMinimo))) || 
                    (tipoPago === 'liquidar' && (!liquidacionInfo || liquidacionInfo.montoLiquidacion === null))
                  }
                >
                  {loading ? 'Procesando...' : 
                    tipoPago === 'liquidar' ? 'Liquidar Préstamo' : 'Registrar Abono'
                  }
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalPagos;
