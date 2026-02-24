import React, { useState } from 'react';
import { buildApiUrl } from '../config/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css';
import './login.css';

function Register({ onBack }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [rol, setRol] = useState('usuario');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl('/api/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password, nombre, rol }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Usuario registrado correctamente. Ahora puedes iniciar sesión.');
        setUsuario('');
        setPassword('');
        setNombre('');
        setRol('usuario');
      } else {
        setError(data.mensaje || 'Error al registrar usuario');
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
        style={{ minWidth: 350, maxWidth: 400 }}
      >
        <h2 className="login-title">Registrar usuario</h2>
        <div className="mb-3">
          <label className="form-label" htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            className="form-control"
            placeholder="Nombre completo"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            required
          />
        </div>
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
        <div className="mb-3">
          <label className="form-label" htmlFor="rol">Rol</label>
          <select
            id="rol"
            className="form-select"
            value={rol}
            onChange={e => setRol(e.target.value)}
          >
            <option value="usuario">Usuario</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
        <button
          type="submit"
          className="btn login-btn w-100"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          ) : (
            'Registrar'
          )}
        </button>
        {error && (
          <div className="alert alert-danger mt-3 animate__animated animate__shakeX" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success mt-3 animate__animated animate__fadeIn" role="alert">
            {success}
          </div>
        )}
        <div className="text-center mt-3">
          <button
            type="button"
            className="btn btn-link"
            onClick={onBack}
          >
            Volver al login
          </button>
        </div>
      </form>
    </div>
  );
}

export default Register;