import React from 'react';
import './EmpresaSelector.css';

function EmpresaSelector({ empresas, onSelect, onLogout }) {
  return (
    <div className="empresa-selector-root d-flex flex-column align-items-center justify-content-center vh-100">
      <div className="empresa-selector-form animate__animated animate__fadeIn">
        <h2 className="empresa-selector-title">Selecciona tu empresa</h2>
        <ul className="empresa-selector-list mb-3">
          {empresas.map(emp => (
            <li
              key={emp.id}
              className="empresa-selector-list-item"
              onClick={() => onSelect(emp)}
            >
              {emp.nombre}
            </li>
          ))}
        </ul>
        <button className="empresa-selector-logout-btn" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export default EmpresaSelector;