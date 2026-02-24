import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';
import './ModuloPrestamos.css';
import ListaPrestamos from './ListaPrestamos';
import NuevoPrestamo from './NuevoPrestamo';
import DetallePrestamo from './DetallePrestamo';
import AlertasVencimiento from './AlertasVencimiento';

const ModuloPrestamos = ({ empresa, usuario }) => {
  const [vistaActual, setVistaActual] = useState('lista');
  const [prestamoSeleccionado, setPrestamoSeleccionado] = useState(null);
  const [alertasVencimiento, setAlertasVencimiento] = useState([]);

  // Usar la empresa que llega por props
  const empresaActual = empresa;

  useEffect(() => {
    // Cargar alertas de vencimiento al iniciar
    cargarAlertasVencimiento();
  }, []);

  const cargarAlertasVencimiento = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/${empresaActual.id}/vencen-hoy`));
      if (response.ok) {
        const data = await response.json();
        setAlertasVencimiento(data);
      }
    } catch (error) {
      console.error('Error al cargar alertas:', error);
    }
  };

  const handleVerPrestamo = (prestamo) => {
    setPrestamoSeleccionado(prestamo);
    setVistaActual('detalle');
  };

  const handleVolverALista = () => {
    setVistaActual('lista');
    setPrestamoSeleccionado(null);
  };

  const handleNuevoPrestamo = () => {
    setVistaActual('nuevo');
  };

  const handlePrestamoCreado = () => {
    setVistaActual('lista');
    // Recargar alertas
    cargarAlertasVencimiento();
  };

  const renderHeader = () => {
    const titles = {
      'lista': 'Lista de Préstamos',
      'nuevo': 'Nuevo Préstamo',
      'detalle': 'Detalle del Préstamo',
      'alertas': 'Alertas de Vencimiento'
    };

    return (
      <div className="prestamos-header">
        <div className="prestamos-title-section">
          <h2 className="prestamos-titulo d-flex align-items-center">
            <span className="prestamos-icon">
              <i className="bi bi-credit-card"></i>
            </span>
            {titles[vistaActual]}
          </h2>
          <p className="prestamos-subtitulo">
            {vistaActual === 'lista' && 'Gestión de préstamos activos'}
            {vistaActual === 'nuevo' && 'Crear un nuevo préstamo'}
            {vistaActual === 'detalle' && 'Información detallada del préstamo'}
            {vistaActual === 'alertas' && 'Préstamos próximos a vencer'}
          </p>
        </div>
        <div className="prestamos-acciones">
          {vistaActual === 'lista' && (
            <>
              <button 
                className="btn btn-warning d-flex align-items-center"
                onClick={() => setVistaActual('alertas')}
              >
                <i className="bi bi-bell me-2"></i>
                Alertas ({alertasVencimiento.length})
              </button>
              <button 
                className="btn btn-success d-flex align-items-center"
                onClick={handleNuevoPrestamo}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Nueva Boleta
              </button>
            </>
          )}
          {(vistaActual === 'nuevo' || vistaActual === 'detalle' || vistaActual === 'alertas') && (
            <button 
              className="btn btn-outline-secondary d-flex align-items-center"
              onClick={handleVolverALista}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Volver a Lista
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="modulo-prestamos">
      {renderHeader()}
      
      <div className="prestamos-contenido">
        {vistaActual === 'lista' && (
          <ListaPrestamos 
            empresa={empresaActual} 
            onVerPrestamo={handleVerPrestamo}
            onNuevoPrestamo={handleNuevoPrestamo}
            usuario={usuario}
          />
        )}
        
        {vistaActual === 'nuevo' && (
          <NuevoPrestamo 
            empresa={empresaActual} 
            onPrestamoCreado={handlePrestamoCreado}
            usuario={usuario}
            onCancelar={handleVolverALista}
          />
        )}
        
        {vistaActual === 'detalle' && prestamoSeleccionado && (
          <DetallePrestamo 
            prestamo={prestamoSeleccionado} 
            empresa={empresaActual}
            onVolver={handleVolverALista}
            usuario={usuario}
            onActualizar={cargarAlertasVencimiento}
          />
        )}
        
        {vistaActual === 'alertas' && (
          <AlertasVencimiento 
            alertas={alertasVencimiento} 
            empresa={empresaActual}
            onVerPrestamo={handleVerPrestamo}
          />
        )}
      </div>
    </div>
  );
};

export default ModuloPrestamos;
