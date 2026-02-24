import React, { useState } from 'react';
import { buildUploadUrl } from './config/api';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './MainLayout.css';
import EmpresaConfig from './empresa/EmpresaConfig';
import AgregarCliente from './cliente/AgregarCliente';
import ListaClientes from "./cliente/ListaClientes";
import Categorias from './inventario/Categorias';
import Ubicaciones from './inventario/Ubicaciones';
import ListaProductos from './inventario/ListaProductos';
import Plazos from './empresa/Plazos';
import ModuloCaja from './caja/ModuloCaja';
import ModuloPrestamos from './prestamos/ModuloPrestamos';
import Home from './home/Home';
import Dashboard from './dashboard/Dashboard';

const menu = [
  {
    key: 'home',
    label: 'Home',
    icon: 'bi-house-door',
    sub: []
  },
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: 'bi-bar-chart',
    sub: []
  },
  {
    key: 'caja',
    label: 'Caja',
    icon: 'bi-cash-stack',
    sub: []
  },
  {
    key: 'prestamos',
    label: 'Boletas',
    icon: 'bi-credit-card',
    sub: []
  },
  {
    key: 'clientes',
    label: 'Clientes',
    icon: 'bi-people',
    sub: [
      { key: 'agregar', label: 'Agregar Cliente', icon: 'bi-person-plus' },
      { key: 'lista', label: 'Lista de Clientes', icon: 'bi-card-list' }
    ]
  },
  {
    key: 'inventario',
    label: 'Inventario',
    icon: 'bi-box-seam',
    sub: [
      { key: 'categorias', label: 'Categorías', icon: 'bi-tags' },
      { key: 'ubicaciones', label: 'Ubicaciones', icon: 'bi-geo-alt' },
      { key: 'productos', label: 'Productos', icon: 'bi-bag' },
    ]
  },
  {
    key: 'configuracion',
    label: 'Configuración',
    icon: 'bi-gear',
    sub: [
      { key: 'empresa', label: 'Empresa', icon: 'bi-building' },
      { key: 'plazos', label: 'Plazos', icon: 'bi-calendar-event' },
    ]
  },
  /*{
    key: 'reportes',
    label: 'Reportes',
    icon: 'bi-graph-up',
    sub: []
  }*/
];



function MainLayout({ empresa, usuario, onLogout, onActualizarEmpresaSeleccionada }) {
  const [selected, setSelected] = useState('home');
  const [expandedMenus, setExpandedMenus] = useState({});
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [submenuPosition, setSubmenuPosition] = useState({ left: 0, top: 0 });

  const toggleMenu = (menuKey) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const renderContent = () => {
    const getPageTitle = () => {
      const menuItem = menu.find(item =>
        item.key === selected || item.sub.some(sub => sub.key === selected)
      );
      if (menuItem) {
        if (menuItem.key === selected) return menuItem.label;
        const subItem = menuItem.sub.find(sub => sub.key === selected);
        return subItem ? subItem.label : menuItem.label;
      }
      return 'Home';
    };

    const content = (() => {
      if (selected === 'empresa')
        return <EmpresaConfig empresa={empresa} onActualizarEmpresaSeleccionada={onActualizarEmpresaSeleccionada} />
      if (selected === 'plazos')
        return <Plazos empresa={empresa} />
      if (selected === 'caja')
        return <ModuloCaja empresa={empresa} usuario={usuario} />
      if (selected === 'agregar')
        return (<AgregarCliente empresa={empresa} onFinish={() => setSelected('lista')} />)
      if (selected === 'lista')
        return <ListaClientes empresa={empresa} />
      if (selected === 'categorias')
        return <Categorias empresa={empresa} />
      if (selected === 'ubicaciones')
        return <Ubicaciones empresa={empresa} />
      if (selected === 'productos')
        return <ListaProductos empresa={empresa} />
      if (selected === 'prestamos')
        return <ModuloPrestamos empresa={empresa} usuario={usuario} />
      if (selected === 'home')
        return <Home empresa={empresa} onNavigate={setSelected} />
      if (selected === 'dashboard')
        return <Dashboard empresa={empresa} usuario={usuario} />
      return <div className="empty-state">
        <h3>{getPageTitle()}</h3>
        <p>Esta sección estará disponible pronto</p>
      </div>;
    })();

    return (
      <div className="page-container">
        <div className="page-header d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="page-title h3 mb-0">{getPageTitle()}</h1>
            <div className="page-breadcrumb text-muted small">
              <i className="bi bi-house-door"></i>
              <span className="mx-2">/</span>
              <span>{getPageTitle()}</span>
            </div>
          </div>
        </div>
        <div className="page-content">
          {content}
        </div>
      </div>
    );
  };

return (
    <div className="mainlayout-root">
      {/* Sidebar */}
      <div className={`mainlayout-sidebar bg-white border-end ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header p-3 border-bottom d-flex align-items-center justify-content-between">
          <button className="btn btn-outline-secondary btn-sm" onClick={toggleSidebar} title="Expandir/Colapsar menú">
            <i className="bi bi-list"></i>
          </button>
          {!sidebarCollapsed && (
            <div className="company-info ms-2">
              <h4 className="company-name mb-0 h6">{empresa.nombre}</h4>
              {empresa.logo && (
                <div className="company-logo mt-2" style={{ width: '100%' }}>
                  <img
                    src={buildUploadUrl(`empresa/${empresa.logo}`)}
                    alt="Logo empresa"
                    className="img-fluid rounded shadow-sm"
                    style={{ width: '100%', height: 'auto', maxHeight: 80, objectFit: 'contain', display: 'block' }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
        <nav className="sidebar-nav nav flex-column mt-3">
          {menu.map(item => (
            <div
              key={item.key}
              className="nav-item position-relative"
              onMouseEnter={e => {
                setHoveredMenu(item.key);
                if (item.sub.length > 0) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setSubmenuPosition({ left: rect.right, top: rect.top });
                }
              }}
              onMouseLeave={() => {
                setHoveredMenu(null);
                setExpandedMenus({});
              }}
            >
              <div
                className={`nav-link d-flex align-items-center ${selected === item.key ? 'active bg-primary text-white' : 'text-dark'} ${item.sub.length > 0 ? 'has-submenu' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  if (item.sub.length > 0 && !sidebarCollapsed) {
                    toggleMenu(item.key);
                  } else if (item.sub.length === 0) {
                    setSelected(item.key);
                  }
                }}
                title={sidebarCollapsed && item.sub.length === 0 ? item.label : undefined}
              >
                <i className={`bi ${item.icon} me-2`}></i>
                {!sidebarCollapsed && (
                  <>
                    <span className="nav-text flex-grow-1">{item.label}</span>
                    {item.sub.length > 0 && (
                      <i className={`bi ms-2 ${expandedMenus[item.key] ? 'bi-chevron-down' : 'bi-chevron-right'}`}></i>
                    )}
                  </>
                )}
              </div>
              {/* Mostrar submenú al hacer hover si la barra está colapsada */}
              {item.sub.length > 0 && hoveredMenu === item.key && (
                <div
                  className="submenu submenu-floating bg-light border rounded shadow-sm p-2"
                  style={{
                    position: 'fixed',
                    left: sidebarCollapsed ? 60 : submenuPosition.left,
                    top: submenuPosition.top,
                    zIndex: 9999,
                    minWidth: 180,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.12)'
                  }}
                  onMouseEnter={() => setHoveredMenu(item.key)}
                  onMouseLeave={() => {
                    setHoveredMenu(null);
                    setExpandedMenus({});
                  }}
                >
                  {item.sub.map(subItem => (
                    <div
                      key={subItem.key}
                      className={`submenu-item nav-link d-flex align-items-center ${selected === subItem.key ? 'active bg-primary text-white' : 'text-dark'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelected(subItem.key);
                        setHoveredMenu(null);
                        setExpandedMenus({});
                      }}
                    >
                      <i className={`bi ${subItem.icon} me-2`}></i>
                      <span className="submenu-text">{subItem.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        {!sidebarCollapsed && (
          <div className="sidebar-footer mt-auto p-3 border-top bg-light">
            <div className="user-info d-flex align-items-center mb-2">
              <div className="user-avatar bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: 36, height: 36 }}>
                <i className="bi bi-person"></i>
              </div>
              <div className="user-details">
                <div className="user-name fw-bold">{usuario.nombre}</div>
                <div className="user-role small text-muted">Administrador</div>
              </div>
            </div>
            <button className="btn btn-outline-danger w-100 mb-2" onClick={onLogout}>
              <i className="bi bi-box-arrow-right me-2"></i>
              Cerrar sesión
            </button>
            <div className="developer-credit text-center small text-muted">
              Desarrollado por <strong>Orozco</strong>
            </div>
          </div>
        )}
      </div>
      {/* Main content */}
      <div className="mainlayout-content flex-grow-1 p-4">
        {renderContent()}
      </div>
    </div>
  );
}

export default MainLayout;