import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';

const NuevoPrestamo = ({ empresa, usuario, onPrestamoCreado, onCancelar }) => {
  const [formData, setFormData] = useState({
    id_cliente: '',
    id_plazo: '',
    id_ubicacion: '',
    id_categoria: '',
    descripcion_articulo: '',
    precio_articulo: '',
    foto_articulo: '',
    observaciones: ''
  });

  const [clientes, setClientes] = useState([]);
  const [plazos, setPlazos] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [historialCliente, setHistorialCliente] = useState(null);
  const [costosPreview, setCostosPreview] = useState(null);
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [loading, setLoading] = useState(false);

  const empresaActual = empresa;

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (busquedaCliente) {
      const filtrados = clientes.filter(cliente =>
        `${cliente.nombres} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}`.toLowerCase()
          .includes(busquedaCliente.toLowerCase()) ||
        cliente.telPrincipal?.includes(busquedaCliente)
      );
      setClientesFiltrados(filtrados);
    } else {
      setClientesFiltrados([]);
    }
  }, [busquedaCliente, clientes]);

  useEffect(() => {
    if (formData.id_plazo && formData.precio_articulo) {
      calcularCostos();
    }
  }, [formData.id_plazo, formData.precio_articulo]);

  const cargarDatos = async () => {
    try {
      const [clientesRes, plazosRes, ubicacionesRes, categoriasRes] = await Promise.all([
        fetch(buildApiUrl(`/api/clientes/empresa/${empresaActual.id}`)),
        fetch(buildApiUrl(`/api/plazos/${empresaActual.id}`)),
        fetch(buildApiUrl(`/api/ubicaciones/empresa/${empresaActual.id}`)),
        fetch(buildApiUrl(`/api/categorias/empresa/${empresaActual.id}`))
      ]);

      if (clientesRes.ok) {
        const clientesData = await clientesRes.json();
        setClientes(clientesData);
      }

      if (plazosRes.ok) {
        const plazosData = await plazosRes.json();
        setPlazos(plazosData);
      }

      if (ubicacionesRes.ok) {
        const ubicacionesData = await ubicacionesRes.json();
        setUbicaciones(ubicacionesData);
      }

      if (categoriasRes.ok) {
        const categoriasData = await categoriasRes.json();
        setCategorias(categoriasData);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const calcularCostos = async () => {
    try {
      const response = await fetch(buildApiUrl('/api/prestamos/calcular-costos'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_plazo: formData.id_plazo,
          precio_articulo: formData.precio_articulo
        })
      });

      if (response.ok) {
        const costos = await response.json();
        setCostosPreview(costos);
      }
    } catch (error) {
      console.error('Error al calcular costos:', error);
    }
  };

  const seleccionarCliente = async (cliente) => {
    setClienteSeleccionado(cliente);
    setFormData(prev => ({ ...prev, id_cliente: cliente.id }));
    setBusquedaCliente('');
    setClientesFiltrados([]);

    // Cargar historial del cliente
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/cliente/${cliente.id}/historial`));
      if (response.ok) {
        const historial = await response.json();
        setHistorialCliente(historial);
      }
    } catch (error) {
      console.error('Error al cargar historial:', error);
    }
  };

  const handleInputChange = (campo, valor) => {
    setFormData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(buildApiUrl('/api/prestamos'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          id_empresa: empresaActual.id,
          usuario_creacion: usuario.usuario
        })
      });

      if (response.ok) {
        const prestamoCreado = await response.json();
        alert('Préstamo creado exitosamente');
        
        // Abrir automáticamente las previsualizaciones de los PDFs
        if (prestamoCreado.pdf_urls) {
          // Abrir boleta en una nueva pestaña
          window.open(buildApiUrl(prestamoCreado.pdf_urls.boleta_preview), '_blank');
          
          // Abrir ticket en otra nueva pestaña después de un pequeño delay
          setTimeout(() => {
            window.open(buildApiUrl(prestamoCreado.pdf_urls.ticket_preview), '_blank');
          }, 500);
        }
        
        onPrestamoCreado();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error al crear préstamo:', error);
      alert('Error al crear préstamo');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return formData.id_cliente && formData.id_plazo && formData.id_ubicacion && 
           formData.id_categoria && formData.descripcion_articulo && formData.precio_articulo;
  };

  return (
    <div className="nuevo-prestamo compacto">
      <h2 className="d-flex align-items-center">
        <i className="bi bi-file-earmark-plus me-2"></i>
        Nueva boleta
      </h2>
      <form onSubmit={handleSubmit} className="prestamo-form compacto-form">
        {/* Selector de cliente */}
        <div className="form-group compacto-row">
          <label>Cliente *</label>
          <div className="cliente-selector compacto-col">
            {!clienteSeleccionado ? (
              <div>
                <div className="cliente-search">
                  <input
                    type="text"
                    placeholder="Buscar cliente por nombre o teléfono..."
                    value={busquedaCliente}
                    onChange={(e) => setBusquedaCliente(e.target.value)}
                  />
                </div>
                
                {clientesFiltrados.length > 0 && (
                  <div className="clientes-dropdown">
                    {clientesFiltrados.map(cliente => (
                      <div 
                        key={cliente.id}
                        className="cliente-option"
                        onClick={() => seleccionarCliente(cliente)}
                      >
                        <div className="cliente-nombre">
                          {cliente.nombres} {cliente.apellidoPaterno} {cliente.apellidoMaterno}
                        </div>
                        <div className="cliente-telefono">{cliente.telPrincipal}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="cliente-seleccionado">
                  <div className="cliente-info">
                    <div className="cliente-datos">
                      <div className="cliente-nombre">
                        {clienteSeleccionado.nombres} {clienteSeleccionado.apellidoPaterno} {clienteSeleccionado.apellidoMaterno}
                      </div>
                      <div className="cliente-telefono">{clienteSeleccionado.telPrincipal}</div>
                    </div>
                    <button 
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        setClienteSeleccionado(null);
                        setHistorialCliente(null);
                        setFormData(prev => ({ ...prev, id_cliente: '' }));
                      }}
                    >
                      Cambiar
                    </button>
                  </div>
                </div>

                {historialCliente && (
                  <div className="historial-resumen">
                    <h4>Historial del Cliente</h4>
                    <div className="historial-stats">
                      <div className="stat-item">
                        <div className="stat-number">{historialCliente.estadisticas.total}</div>
                        <div className="stat-label">Total</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{historialCliente.estadisticas.vigentes}</div>
                        <div className="stat-label">Vigentes</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{historialCliente.estadisticas.pagados}</div>
                        <div className="stat-label">Pagados</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{historialCliente.estadisticas.perdidos}</div>
                        <div className="stat-label">Perdidos</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{historialCliente.estadisticas.vendidos}</div>
                        <div className="stat-label">Vendidos</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Datos del préstamo */}
        <div className="form-row compacto-row">
          <div className="form-group compacto-col">
            <label>Plazo *</label>
            <select 
              value={formData.id_plazo} 
              onChange={(e) => handleInputChange('id_plazo', e.target.value)}
              required
            >
              <option value="">Seleccionar plazo</option>
              {plazos.map(plazo => (
                <option key={plazo.id} value={plazo.id}>
                  {plazo.nombre} ({plazo.diasPlazo} días)
                </option>
              ))}
            </select>
          </div>
          <div className="form-group compacto-col">
            <label>Ubicación *</label>
            <select 
              value={formData.id_ubicacion} 
              onChange={(e) => handleInputChange('id_ubicacion', e.target.value)}
              required
            >
              <option value="">Seleccionar ubicación</option>
              {ubicaciones.map(ubicacion => (
                <option key={ubicacion.id} value={ubicacion.id}>
                  {ubicacion.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group compacto-col">
            <label>Categoría *</label>
            <select 
              value={formData.id_categoria} 
              onChange={(e) => handleInputChange('id_categoria', e.target.value)}
              required
            >
              <option value="">Seleccionar categoría</option>
              {categorias.map(categoria => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row compacto-row">
          <div className="form-group compacto-col">
            <label>Precio del artículo *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.precio_articulo}
              onChange={(e) => handleInputChange('precio_articulo', e.target.value)}
              required
            />
          </div>
          <div className="form-group compacto-col" style={{ flex: 2 }}>
            <label>Descripción del artículo *</label>
            <textarea
              value={formData.descripcion_articulo}
              onChange={(e) => handleInputChange('descripcion_articulo', e.target.value)}
              required
              rows={2}
              style={{ resize: 'none' }}
            />
          </div>
        </div>
        <div className="form-row compacto-row">
          <div className="form-group compacto-col" style={{ maxWidth: '220px' }}>
            <label>Observaciones</label>
            <textarea
              value={formData.observaciones}
              onChange={(e) => handleInputChange('observaciones', e.target.value)}
              rows={1}
              maxLength={60}
              style={{ resize: 'none', width: '100%' }}
              placeholder="Opcional"
            />
          </div>
        </div>
        {/* Vista previa de costos */}
        {costosPreview && (
          <div className="costos-preview compacto-costos">
            <h3>Vista Previa de Costos</h3>
            <table className="costos-table compacto-table">
              <tbody>
                <tr>
                  <th>Préstamo</th>
                  <td>${(costosPreview.prestamo ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <th>Avalúo</th>
                  <td>${(costosPreview.avaluo ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <th>Intereses</th>
                  <td>${(costosPreview.intereses ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <th>Almacenaje</th>
                  <td>${(costosPreview.almacenaje ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <th>IVA</th>
                  <td>${(costosPreview.iva ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                  <th>Refrendo</th>
                  <td>${(costosPreview.refrendo ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
                <tr className="total-row">
                  <th>TOTAL</th>
                  <td>${(costosPreview.total ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <div className="form-actions compacto-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={!isFormValid() || loading}
          >
            {loading ? 'Creando...' : 'Crear Préstamo'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NuevoPrestamo;
