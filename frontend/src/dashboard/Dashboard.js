import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '../config/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import './Dashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

function Dashboard({ empresa, usuario }) {
  const [stats, setStats] = useState({
    totalPrestamos: 0,
    prestamosActivos: 0,
    prestamosVencidos: 0,
    prestamosLiquidados: 0,
    totalClientes: 0,
    totalProductos: 0,
    montoTotal: 0,
    ingresosMes: 0
  });

  const [categorias, setCategorias] = useState([]);
  const [publicidad, setPublicidad] = useState([]);
  const [resumenFinanciero, setResumenFinanciero] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
    cargarEstadisticasCategorias();
    cargarEstadisticasPublicidad();
    cargarResumenFinanciero();
  }, [empresa]);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      
      // Cargar estadísticas de préstamos
      const resPrestamos = await fetch(buildApiUrl(`/api/prestamos/${empresa.id}`));
      
      let prestamos = [];
      if (resPrestamos.ok) {
        prestamos = await resPrestamos.json();
      } else {
        console.error('Error al cargar préstamos:', await resPrestamos.text());
      }
      
      // Cargar clientes
      const resClientes = await fetch(buildApiUrl(`/api/clientes/empresa/${empresa.id}`));
      
      let clientes = [];
      if (resClientes.ok) {
        clientes = await resClientes.json();
      } else {
        console.error('Error al cargar clientes:', await resClientes.text());
      }
      
      // Cargar productos
      const resProductos = await fetch(buildApiUrl(`/api/productos/empresa/${empresa.id}`));
      
      let productos = [];
      if (resProductos.ok) {
        productos = await resProductos.json();
      } else {
        console.error('Error al cargar productos:', await resProductos.text());
      }

      // Calcular estadísticas
      const prestamosActivos = prestamos.filter(p => p.estado === 'vigente').length;
      const prestamosVencidos = prestamos.filter(p => {
        if (p.estado !== 'vigente') return false;
        const fechaVencimiento = new Date(p.fecha_vencimiento);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        fechaVencimiento.setHours(0, 0, 0, 0);
        return fechaVencimiento < hoy;
      }).length;
      const prestamosLiquidados = prestamos.filter(p => p.estado === 'pagado').length;
      
      const montoTotal = prestamos
        .filter(p => p.estado === 'vigente')
        .reduce((sum, p) => sum + parseFloat(p.avaluo || 0), 0);

      // Ingresos del mes actual
      const inicioMes = new Date();
      inicioMes.setDate(1);
      inicioMes.setHours(0, 0, 0, 0);
      
      const ingresosMes = prestamos
        .filter(p => {
          const fechaPrestamo = new Date(p.fecha_creacion);
          return fechaPrestamo >= inicioMes && p.estado === 'pagado';
        })
        .reduce((sum, p) => sum + parseFloat(p.intereses || 0), 0);

      const estadisticas = {
        totalPrestamos: prestamos.length,
        prestamosActivos,
        prestamosVencidos,
        prestamosLiquidados,
        totalClientes: clientes.length,
        totalProductos: productos.length,
        montoTotal,
        ingresosMes
      };
      
      setStats(estadisticas);
      
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticasCategorias = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/${empresa.id}/estadisticas/categorias`));
      if (response.ok) {
        const data = await response.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas de categorías:', error);
    }
  };

  const cargarEstadisticasPublicidad = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/clientes/empresa/${empresa.id}/estadisticas/publicidad`));
      if (response.ok) {
        const data = await response.json();
        setPublicidad(data);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas de publicidad:', error);
    }
  };

  const cargarResumenFinanciero = async () => {
    try {
      const response = await fetch(buildApiUrl(`/api/prestamos/${empresa.id}/estadisticas/resumen-financiero`));
      if (response.ok) {
        const data = await response.json();
        setResumenFinanciero(data);
      }
    } catch (error) {
      console.error('Error al cargar resumen financiero:', error);
    }
  };

  // Datos para gráfica de pastel de préstamos
  const pieData = {
    labels: ['Activos', 'Vencidos', 'Liquidados'],
    datasets: [
      {
        data: [stats.prestamosActivos, stats.prestamosVencidos, stats.prestamosLiquidados],
        backgroundColor: [
          '#28a745',
          '#dc3545',
          '#6c757d'
        ],
        borderColor: [
          '#1e7e34',
          '#bd2130',
          '#545b62'
        ],
        borderWidth: 2
      }
    ]
  };

  // Opciones para la gráfica de pastel
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Datos para gráfica de categorías más empeñadas
  const categoriasData = {
    labels: categorias.map(cat => cat.categoria),
    datasets: [
      {
        label: 'Total Préstamos',
        data: categorias.map(cat => cat.total_prestamos),
        backgroundColor: '#007bff',
        borderColor: '#0056b3',
        borderWidth: 1
      }
    ]
  };

  // Datos para gráfica de origen de clientes (publicidad)
  const publicidadData = {
    labels: publicidad.map(pub => pub.fuente_publicidad),
    datasets: [
      {
        data: publicidad.map(pub => pub.total_clientes),
        backgroundColor: [
          '#28a745', '#dc3545', '#ffc107', '#17a2b8', 
          '#6f42c1', '#fd7e14', '#20c997', '#6c757d'
        ],
        borderColor: [
          '#1e7e34', '#bd2130', '#d39e00', '#117a8b',
          '#59359a', '#e8590c', '#1aa179', '#545b62'
        ],
        borderWidth: 2
      }
    ]
  };

  // Opciones para gráficas de barras
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  // Opciones para gráfica de publicidad (pie chart)
  const publicidadOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          font: {
            size: 11
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} clientes (${percentage}%)`;
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-3">Cargando estadísticas...</p>
          <p className="text-muted">Empresa ID: {empresa.id}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header con información de la empresa */}
      <div className="dashboard-header mb-4">
        <div className="row align-items-center">
          <div className="col-md-8">
            <h2 className="dashboard-title">
              <i className="bi bi-graph-up me-2"></i>
              Dashboard - {empresa.nombre}
            </h2>
            <p className="dashboard-subtitle text-muted">
              Resumen general de la actividad de tu casa de empeño
            </p>
          </div>
          <div className="col-md-4 text-end">
            <div className="dashboard-date">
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

      {/* Tarjetas de estadísticas */}
      <div className="row g-4 mb-4">
        <div className="col-md-3 col-sm-6">
          <div className="stat-card stat-card-primary">
            <div className="stat-icon">
              <i className="bi bi-credit-card"></i>
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.totalPrestamos}</h3>
              <p className="stat-label">Total Boletas</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="stat-card stat-card-success">
            <div className="stat-icon">
              <i className="bi bi-people"></i>
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.totalClientes}</h3>
              <p className="stat-label">Clientes</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="stat-card stat-card-warning">
            <div className="stat-icon">
              <i className="bi bi-box-seam"></i>
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.totalProductos}</h3>
              <p className="stat-label">Productos</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div className="stat-card stat-card-info">
            <div className="stat-icon">
              <i className="bi bi-currency-dollar"></i>
            </div>
            <div className="stat-content">
              <h3 className="stat-number">${stats.montoTotal.toLocaleString()}</h3>
              <p className="stat-label">Monto Activo</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficas de análisis */}
      <div className="row g-4 mb-4">
        {/* Gráfica de categorías más empeñadas */}
        <div className="col-md-6">
          <div className="chart-card">
            <div className="chart-header">
              <h4 className="chart-title">
                <i className="bi bi-bar-chart me-2"></i>
                Categorías Más Empeñadas
              </h4>
              <p className="chart-subtitle">Top categorías por número de préstamos</p>
            </div>
            <div className="chart-container">
              <Bar data={categoriasData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Gráfica de origen de clientes */}
        <div className="col-md-6">
          <div className="chart-card">
            <div className="chart-header">
              <h4 className="chart-title">
                <i className="bi bi-pie-chart me-2"></i>
                Origen de Clientes
              </h4>
              <p className="chart-subtitle">De dónde provienen nuestros clientes</p>
            </div>
            <div className="chart-container">
              <Pie data={publicidadData} options={publicidadOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Resumen financiero y estado de boletas */}
      <div className="row g-4">
        {/* Resumen financiero */}
        <div className="col-md-6">
          <div className="info-card">
            <div className="info-header">
              <h4 className="info-title">
                <i className="bi bi-currency-dollar me-2"></i>
                Resumen Financiero
              </h4>
            </div>
            <div className="info-content">
              <div className="row text-center">
                <div className="col-6">
                  <div className="financial-stat">
                    <h5 className="text-success">${resumenFinanciero.capital_activo?.toLocaleString() || 0}</h5>
                    <p>Capital Activo</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="financial-stat">
                    <h5 className="text-info">${resumenFinanciero.capital_recuperado?.toLocaleString() || 0}</h5>
                    <p>Capital Recuperado</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="financial-stat">
                    <h5 className="text-primary">${resumenFinanciero.ingresos_mes?.total_ingresos?.toLocaleString() || 0}</h5>
                    <p>Ingresos del Mes</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="financial-stat">
                    <h5 className="text-warning">{resumenFinanciero.proximos_vencer || 0}</h5>
                    <p>Próximos a Vencer</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gráfica de estado de boletas */}
        <div className="col-md-6">
          <div className="chart-card">
            <div className="chart-header">
              <h4 className="chart-title">
                <i className="bi bi-pie-chart me-2"></i>
                Estado de Boletas
              </h4>
              <p className="chart-subtitle">Distribución por estado actual</p>
            </div>
            <div className="chart-container">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Resumen de actividad reciente */}
      <div className="row g-4 mt-2">
        <div className="col-12">
          <div className="activity-card">
            <div className="activity-header">
              <h4 className="activity-title">
                <i className="bi bi-clock-history me-2"></i>
                Resumen de Boletas
              </h4>
            </div>
            <div className="activity-content">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="activity-stat">
                    <h5 className="text-success">{stats.prestamosActivos}</h5>
                    <p>Boletas Activas</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="activity-stat">
                    <h5 className="text-danger">{stats.prestamosVencidos}</h5>
                    <p>Boletas Vencidas</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="activity-stat">
                    <h5 className="text-secondary">{stats.prestamosLiquidados}</h5>
                    <p>Boletas Liquidadas</p>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="activity-stat">
                    <h5 className="text-primary">
                      {stats.totalPrestamos > 0 
                        ? ((stats.prestamosActivos / stats.totalPrestamos) * 100).toFixed(1)
                        : 0}%
                    </h5>
                    <p>Tasa de Actividad</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
