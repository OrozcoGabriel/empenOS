import React, { useState } from 'react';
import Register from './Register';
import { buildApiUrl } from '../config/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css';
import './login.css';

function Login({ onLogin }) {
  const [showRegister, setShowRegister] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (showRegister) {
    return <Register onBack={() => setShowRegister(false)} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl('/api/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        onLogin(data.usuario);
      } else {
        setError(data.mensaje || 'Error de autenticación');
      }
    } catch {
      setError('Error de conexión');
    }
    setLoading(false);
  };

  return (
    <div className="d-flex justify-content-center align-items-center login-bg">
      <form
        onSubmit={handleSubmit}
        className="login-form animate__animated animate__fadeIn"
      >
        <h2 className="login-title">Iniciar sesión</h2>
        <div className="mb-3">
          <label className="form-label" htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            type="text"
            className="form-control"
            placeholder="Usuario"
            value={usuario}
            onChange={e => setUsuario(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            className="form-control"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="btn login-btn w-100"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          ) : (
            'Entrar'
          )}
        </button>
        {error && (
          <div className="alert alert-danger mt-3 animate__animated animate__shakeX" role="alert">
            {error}
          </div>
        )}
        <div className="text-center mt-3">
          <button
            type="button"
            className="btn btn-link"
            onClick={() => setShowRegister(true)}
          >
            ¿No tienes cuenta? Agregar usuario
          </button>
        </div>
      </form>
    </div>
  );
}

export default Login;