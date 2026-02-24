// Configuración centralizada de la API
const API_CONFIG = {
  // URL base del backend
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:4000',
  
  // Endpoints principales
  API: {
    // Autenticación
    LOGIN: '/api/login',
    REGISTER: '/api/register',
    
    // Empresas
    EMPRESAS: '/api/empresas',
    
    // Clientes
    CLIENTES: '/api/clientes',
    
    // Préstamos
    PRESTAMOS: '/api/prestamos',
    
    // Categorías
    CATEGORIAS: '/api/categorias',
    
    // Ubicaciones
    UBICACIONES: '/api/ubicaciones',
    
    // Productos
    PRODUCTOS: '/api/productos',
    
    // Plazos
    PLAZOS: '/api/plazos',
    
    // Caja
    CAJA: '/api/caja',
    
    // Uploads
    UPLOADS: '/uploads'
  }
};

// Función helper para construir URLs completas
export const buildApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Función helper para construir URLs de uploads
export const buildUploadUrl = (path) => {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.API.UPLOADS}/${path}`;
};

// Exportar configuración
export default API_CONFIG;
