import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';

const ListaPrestamos = ({ empresa, usuario, onVerPrestamo, onNuevoPrestamo }) => {
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    estado: '',
    cliente: '',
    categoria: '',
    fecha_inicio: '',
    fecha_fin: ''
  });
  const [categorias, setCategorias] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  const empresaActual = empresa;

  useEffect(() => {
    cargarPrestamos();
    cargarCategorias();
  }, [filtros]);

  useEffect(() => {
    // Cargar clientes al montar
    const cargarClientes = async () => {
      try {
        const res = await fetch(buildApiUrl(`/api/clientes/empresa/${empresaActual.id}`));
        if (res.ok) {
          const data = await res.json();
          setClientes(data);
        }
      } catch (e) { console.error(e); }
    };
    cargarClientes();
  }, []);

  useEffect(() => {
    if (busquedaCliente) {
      const filtrados = clientes.filter(cliente =>
        `${cliente.nombres} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}`.toLowerCase().includes(busquedaCliente.toLowerCase()) ||
        cliente.telPrincipal?.includes(busquedaCliente)
      );
      setClientesFiltrados(filtrados);
    } else {
      setClientesFiltrados([]);
    }
  }, [busquedaCliente, clientes]);

  const cargarPrestamos = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.keys(filtros).forEach(key => {
        if (filtros[key]) {
          params.append(key, filtros[key]);
        }
      });

      const response = await fetch(buildApiUrl(`/api/prestamos/${empresaActual.id}?${params}`));
      if (response.ok) {
        const data = await response.json();
        setPrestamos(data);
      }
    } catch (error) {
      console.error('Error al cargar préstamos:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarCategorias = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/categorias/empresa/${empresaActual.id}`));
      if (response.ok) {
        const data = await response.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error('Error al cargar categorías:', error);
    }
  };

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      estado: '',
      cliente: '',
      categoria: '',
      fecha_inicio: '',
      fecha_fin: ''
    });
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      vigente: 'estado-vigente',
      pagado: 'estado-pagado',
      perdido: 'estado-perdido',
      vendido: 'estado-vendido'
    };
    return badges[estado] || '';
  };

  const getDiasVencimiento = (fechaVencimiento, estado) => {
    if (estado !== 'vigente') return null;
    
    const hoy = new Date();
    const vencimiento = new Date(fechaVencimiento);
    const diffTime = vencimiento - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return <span className="dias-vencido">Vencido ({Math.abs(diffDays)} días)</span>;
    } else if (diffDays === 0) {
      return <span className="dias-vencido">Vence hoy</span>;
    } else {
      return <span className="dias-vigente">{diffDays} días</span>;
    }
  };

  const seleccionarCliente = (cliente) => {
    setClienteSeleccionado(cliente);
    setBusquedaCliente(`${cliente.nombres} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}`);
    setFiltros(prev => ({ ...prev, cliente: cliente.nombres }));
    setClientesFiltrados([]);
  };

  const limpiarCliente = () => {
    setClienteSeleccionado(null);
    setBusquedaCliente('');
    setFiltros(prev => ({ ...prev, cliente: '' }));
  };

  if (loading) {
    return <div className="loading">Cargando préstamos...</div>;
  }

  return (
    <div className="lista-prestamos">
      <div className="prestamos-filters">
        <div className="filter-group">
          <label>Estado:</label>
          <select 
            value={filtros.estado} 
            onChange={(e) => handleFiltroChange('estado', e.target.value)}
          >
            <option value="">Todos</option>
            <option value="vigente">Vigente</option>
            <option value="pagado">Pagado</option>
            <option value="perdido">Perdido</option>
            <option value="vendido">Vendido</option>
          </select>
        </div>

        <div className="filter-group" style={{ position: 'relative' }}>
          <label>Cliente:</label>
          {!clienteSeleccionado ? (
            <>
              <input
                type="text"
                placeholder="Nombre del cliente"
                value={busquedaCliente}
                onChange={e => setBusquedaCliente(e.target.value)}
                autoComplete="off"
              />
              {clientesFiltrados.length > 0 && (
                <div className="clientes-dropdown">
                  {clientesFiltrados.map(cliente => (
                    <div
                      key={cliente.id}
                      className="cliente-option"
                      onMouseDown={() => seleccionarCliente(cliente)}
                    >
                      {cliente.nombres} {cliente.apellidoPaterno} {cliente.apellidoMaterno}
                      <div className="cliente-telefono">{cliente.telPrincipal}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="cliente-seleccionado">
              <span>{clienteSeleccionado.nombres} {clienteSeleccionado.apellidoPaterno} {clienteSeleccionado.apellidoMaterno}</span>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={limpiarCliente} style={{marginLeft:8}}>Cambiar</button>
            </div>
          )}
        </div>

        <div className="filter-group">
          <label>Categoría:</label>
          <select 
            value={filtros.categoria} 
            onChange={(e) => handleFiltroChange('categoria', e.target.value)}
          >
            <option value="">Todas</option>
            {categorias.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.nombre}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Fecha inicio:</label>
          <input
            type="date"
            value={filtros.fecha_inicio}
            onChange={(e) => handleFiltroChange('fecha_inicio', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Fecha fin:</label>
          <input
            type="date"
            value={filtros.fecha_fin}
            onChange={(e) => handleFiltroChange('fecha_fin', e.target.value)}
          />
        </div>

        <button 
          className="btn btn-secondary"
          onClick={limpiarFiltros}
        >
          Limpiar
        </button>
      </div>

      <div className="prestamos-stats">
        <p>Total de préstamos: <strong>{prestamos.length}</strong></p>
      </div>

      <table className="prestamos-table">
        <thead>
          <tr>
            <th>Folio</th>
            <th>Cliente</th>
            <th>Artículo</th>
            <th>Monto</th>
            <th>Fecha Emisión</th>
            <th>Vencimiento</th>
            <th>Estado</th>
            <th>Días</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {prestamos.map(prestamo => (
            <tr key={prestamo.id}>
              <td>{prestamo.folio}</td>
              <td>
                {prestamo.nombres} {prestamo.apellidoPaterno} {prestamo.apellidoMaterno}
              </td>
              <td>{prestamo.descripcion_articulo}</td>
              <td>${prestamo.precio_articulo.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
              <td>{new Date(prestamo.fecha_emision).toLocaleDateString('es-MX')}</td>
              <td>{new Date(prestamo.fecha_vencimiento).toLocaleDateString('es-MX')}</td>
              <td>
                <span className={`estado-badge ${getEstadoBadge(prestamo.estado)}`}>
                  {prestamo.estado}
                </span>
              </td>
              <td>{getDiasVencimiento(prestamo.fecha_vencimiento, prestamo.estado)}</td>
              <td>
                <button 
                  className="btn btn-sm btn-outline-primary d-flex align-items-center"
                  onClick={() => onVerPrestamo(prestamo)}
                >
                  <i className="bi bi-eye me-1"></i>
                  Ver
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {prestamos.length === 0 && (
        <div className="no-prestamos">
          <p>No se encontraron préstamos con los filtros seleccionados.</p>
          <button 
            className="btn btn-success d-flex align-items-center"
            onClick={onNuevoPrestamo}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Crear primer préstamo
          </button>
        </div>
      )}
    </div>
  );
};

export default ListaPrestamos;
