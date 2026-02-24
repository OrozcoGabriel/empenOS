import React, { useState, useEffect } from 'react';
import Login from './login/Login';
import EmpresaSelector from './empresa/EmpresaSelector';
import MainLayout from './MainLayout';
import { buildApiUrl } from './config/api';
import './App.css';
import './common.css';
import './forms.css';
import './variables.css';
import './responsive.css';
import 'animate.css';

function App() {
  const [usuario, setUsuario] = useState(JSON.parse(localStorage.getItem('usuario')) || null);
  const [empresas, setEmpresas] = useState([]);
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState(
    JSON.parse(localStorage.getItem('empresaSeleccionada')) || null
  );

  const handleSeleccionEmpresa = (empresa) => {
    setEmpresaSeleccionada(empresa);
    localStorage.setItem('empresaSeleccionada', JSON.stringify(empresa));
  };

  const handleLogin = async (usuario) => {
    setUsuario(usuario);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  };

  useEffect(() => {
    const cargarEmpresas = async () => {
      if (usuario && empresas.length === 0) {
        const res = await fetch(buildApiUrl(`/api/empresas/usuario/${usuario.id}`));
        const data = await res.json();
        setEmpresas(data);
      }
    };
    cargarEmpresas();
  }, [usuario]);

  useEffect(() => {
    if (!empresaSeleccionada && empresas.length === 1) {
      setEmpresaSeleccionada(empresas[0]);
    }
  }, [empresas, empresaSeleccionada]);

  const handleLogout = () => {
    setUsuario(null);
    setEmpresas([]);
    setEmpresaSeleccionada(null);
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    localStorage.removeItem('empresaSeleccionada');
  };

  if (!usuario) return <Login onLogin={handleLogin} />;

  if (empresas.length === 0) {
    // Puedes mostrar un spinner o mensaje de carga
    return <div style={{textAlign: 'center', marginTop: '3rem'}}>No hay empresas cargadas, por favor contacte a un administrador</div>;
  }

  if (!empresaSeleccionada && empresas.length > 1)
    return <EmpresaSelector empresas={empresas} onSelect={handleSeleccionEmpresa} onLogout={handleLogout} />;

  if (empresaSeleccionada)
    return (
      <MainLayout
        empresa={empresaSeleccionada}
        usuario={usuario}
        onLogout={handleLogout}
        onActualizarEmpresaSeleccionada={setEmpresaSeleccionada}
      />
    );

  return null;
}

export default App;
