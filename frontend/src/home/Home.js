import React from 'react';
import { buildUploadUrl } from '../config/api';
import './Home.css';

function Home({ empresa, onNavigate }) {
  return (
    <div className="home-container">
      <div className="home-header mb-4">
        <div className="row align-items-center">
          <div className="col-md-8">
            <h2 className="home-title">
              <i className="bi bi-house-door me-2"></i>
              Bienvenido a {empresa.nombre}
            </h2>
            <p className="home-subtitle text-muted">
              Accede rápidamente a las funciones principales de tu casa de empeño
            </p>
          </div>
          <div className="col-md-4 text-end">
            <div className="home-date">
              <i className="bi bi-calendar3 me-2"></i>
              {new Date().toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid py-4">
        <div className="row g-4">
          <div className="col-md-3">
            <div
              className="card text-center shadow-sm h-100 home-card clickable"
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('caja')}
              title="Ir a Caja"
            >
              <div className="card-body">
                <div className="home-card-icon text-success mb-3">
                  <i className="bi bi-cash-stack"></i>
                </div>
                <h5 className="card-title">Caja</h5>
                <p className="card-text">Gestión diaria de movimientos y saldo</p>
                <div className="home-card-footer">
                  <small className="text-muted">Gestión financiera</small>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div
              className="card text-center shadow-sm h-100 home-card clickable"
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('prestamos')}
              title="Ir a Préstamos"
            >
              <div className="card-body">
                <div className="home-card-icon text-primary mb-3">
                  <i className="bi bi-credit-card"></i>
                </div>
                <h5 className="card-title">Boletas</h5>
                <p className="card-text">Gestión de préstamos y empeños</p>
                <div className="home-card-footer">
                  <small className="text-muted">Operaciones principales</small>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div
              className="card text-center shadow-sm h-100 home-card clickable"
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('lista')}
              title="Ir a Clientes"
            >
              <div className="card-body">
                <div className="home-card-icon text-info mb-3">
                  <i className="bi bi-people"></i>
                </div>
                <h5 className="card-title">Clientes</h5>
                <p className="card-text">Administración de clientes registrados</p>
                <div className="home-card-footer">
                  <small className="text-muted">Base de datos</small>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div
              className="card text-center shadow-sm h-100 home-card clickable"
              style={{ cursor: 'pointer' }}
              onClick={() => onNavigate('productos')}
              title="Ir a Inventario"
            >
              <div className="card-body">
                <div className="home-card-icon text-warning mb-3">
                  <i className="bi bi-box-seam"></i>
                </div>
                <h5 className="card-title">Inventario</h5>
                <p className="card-text">Control de productos y categorías</p>
                <div className="home-card-footer">
                  <small className="text-muted">Gestión de stock</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de acciones rápidas */}
        <div className="row g-4 mt-4">
          <div className="col-12">
            <div className="quick-actions-card">
              <div className="quick-actions-header">
                <h4 className="quick-actions-title">
                  <i className="bi bi-lightning me-2"></i>
                  Acciones Rápidas
                </h4>
                <p className="quick-actions-subtitle">Funciones más utilizadas para agilizar tu trabajo</p>
              </div>
              
              <div className="row g-3">
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-primary w-100 quick-action-btn"
                    onClick={() => onNavigate('prestamos')}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Nueva Boleta
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-success w-100 quick-action-btn"
                    onClick={() => onNavigate('agregar')}
                  >
                    <i className="bi bi-person-plus me-2"></i>
                    Agregar Cliente
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-info w-100 quick-action-btn"
                    onClick={() => onNavigate('dashboard')}
                  >
                    <i className="bi bi-graph-up me-2"></i>
                    Ver Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Información de la empresa */}
        <div className="row g-4 mt-4">
          <div className="col-md-8">
            <div className="empresa-info-card">
              <div className="empresa-info-header">
                <h4 className="empresa-info-title">
                  <i className="bi bi-building me-2"></i>
                  Información de la Empresa
                </h4>
              </div>
              <div className="empresa-info-content">
                <div className="row">
                  <div className="col-md-6">
                    <div className="info-group">
                      <label className="info-label">Razón Social:</label>
                      <span className="info-value">{empresa.nombre}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-group">
                      <label className="info-label">RFC:</label>
                      <span className="info-value">{empresa.rfc || 'No especificado'}</span>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="info-group">
                      <label className="info-label">Dirección:</label>
                      <span className="info-value">
                        {[empresa.calle, empresa.colonia, empresa.ciudad, empresa.estado]
                          .filter(Boolean)
                          .join(', ') || 'No especificada'}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-group">
                      <label className="info-label">Teléfono:</label>
                      <span className="info-value">{empresa.telefono || 'No especificado'}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-group">
                      <label className="info-label">Correo:</label>
                      <span className="info-value">{empresa.correo || 'No especificado'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="logo-card">
              <div className="logo-header">
                <h4 className="logo-title">Logo de la Empresa</h4>
              </div>
              <div className="logo-content">
                {empresa.logo ? (
                  <img
                    src={buildUploadUrl(`empresa/${empresa.logo}`)}
                    alt="Logo de la empresa"
                    className="empresa-logo"
                  />
                ) : (
                  <div className="no-logo">
                    <i className="bi bi-image"></i>
                    <p>Sin logo configurado</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
