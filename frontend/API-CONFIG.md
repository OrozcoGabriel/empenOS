# Configuración Centralizada de la API

Este proyecto ahora cuenta con una configuración centralizada para las URLs del backend, lo que facilita el cambio del entorno de desarrollo a producción.

## Archivos Creados

### 1. `/src/config/api.js`
Archivo principal de configuración que contiene:
- `API_CONFIG`: Objeto con la configuración base
- `buildApiUrl()`: Función helper para construir URLs de API
- `buildUploadUrl()`: Función helper para construir URLs de uploads

### 2. `/.env`
Archivo de variables de entorno para desarrollo local:
```env
REACT_APP_API_URL=http://localhost:4000
REACT_APP_APP_NAME=empenOS
REACT_APP_VERSION=1.0.0
```

### 3. `/.env.example`
Plantilla de ejemplo para el archivo `.env`

## Uso

### Importar las funciones helper
```javascript
import { buildApiUrl, buildUploadUrl } from '../config/api';
```

### Para llamadas a la API
```javascript
// Antes
const response = await fetch('http://localhost:4000/api/clientes/empresa/1');

// Después
const response = await fetch(buildApiUrl('/api/clientes/empresa/1'));
```

### Para URLs de archivos subidos
```javascript
// Antes
<img src={`http://localhost:4000/uploads/empresa/${logo}`} />

// Después
<img src={buildUploadUrl(`empresa/${logo}`)} />
```

## Configuración para Diferentes Entornos

### Desarrollo Local
```env
REACT_APP_API_URL=http://localhost:4000
```

### Producción
```env
REACT_APP_API_URL=https://tu-dominio.com
```

### Testing
```env
REACT_APP_API_URL=http://localhost:3001
```

## Cambios Realizados

Se han actualizado los siguientes archivos para usar la configuración centralizada:

### Autenticación
- `src/login/Login.js`
- `src/login/Register.js`

### Aplicación Principal
- `src/App.js`
- `src/MainLayout.js`

### Dashboard
- `src/dashboard/Dashboard.js`

### Clientes
- `src/cliente/ListaClientes.js`
- `src/cliente/AgregarCliente.js`
- `src/cliente/VerCliente.js`

### Empresa
- `src/empresa/EmpresaConfig.js`
- `src/empresa/Plazos.js`

### Inventario
- `src/inventario/AgregarProducto.js`
- `src/inventario/Categorias.js`
- `src/inventario/ListaProductos.js`
- `src/inventario/Ubicaciones.js`

### Préstamos
- `src/prestamos/DetallePrestamo.js`
- `src/prestamos/ListaPrestamos.js`
- `src/prestamos/ModalPagos.js`
- `src/prestamos/ModuloPrestamos.js`
- `src/prestamos/NuevoPrestamo.js`

### Caja
- `src/caja/Cuentas.js`
- `src/caja/ModuloCaja.js`
- `src/caja/MovimientosCaja.js`
- `src/caja/NuevoMovimiento.js`
- `src/caja/ResumenCaja.js`

### Home
- `src/home/Home.js`

## Ventajas

1. **Centralización**: Un solo lugar para cambiar la URL del backend
2. **Flexibilidad**: Fácil configuración para diferentes entornos
3. **Mantenibilidad**: Menos código duplicado y más fácil de mantener
4. **Escalabilidad**: Fácil agregar nuevas configuraciones en el futuro

## Notas Importantes

- El archivo `.env` está incluido en el repositorio para facilitar el desarrollo local
- Para producción, asegúrate de configurar las variables de entorno correctamente
- Las variables de entorno deben comenzar con `REACT_APP_` para ser accesibles en React
