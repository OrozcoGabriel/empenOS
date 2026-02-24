# Configuración de API Centralizada - EmpenOS Frontend

## ✅ Migración Completada

Se ha centralizado exitosamente la configuración de URL del backend en el frontend de EmpenOS.

### 📁 Archivos Creados

1. **`src/config/api.js`** - Configuración centralizada de la API
2. **`.env`** - Variables de entorno
3. **`.env.example`** - Plantilla de variables de entorno

### 🔧 Configuración

#### Variables de Entorno (`.env`)
```bash
REACT_APP_API_URL=http://localhost:4000
REACT_APP_APP_NAME=empenOS
REACT_APP_VERSION=1.0.0
```

#### Funciones Helper (`src/config/api.js`)
```javascript
// Construir URL completa de API
buildApiUrl('/api/clientes') // → http://localhost:4000/api/clientes

// Construir URL de uploads
buildUploadUrl('empresa/logo.png') // → http://localhost:4000/uploads/empresa/logo.png
```

### 📝 Archivos Migrados

#### ✅ Autenticación
- `src/App.js`
- `src/login/Login.js`
- `src/login/Register.js`

#### ✅ Dashboard
- `src/dashboard/Dashboard.js`

#### ✅ Clientes
- `src/cliente/AgregarCliente.js`
- `src/cliente/ListaClientes.js`
- `src/cliente/VerCliente.js`

#### ✅ Empresa
- `src/empresa/EmpresaConfig.js`
- `src/empresa/Plazos.js`

#### ✅ Inventario
- `src/inventario/AgregarProducto.js`
- `src/inventario/Categorias.js`
- `src/inventario/ListaProductos.js`
- `src/inventario/Ubicaciones.js`

#### ✅ Préstamos
- `src/prestamos/DetallePrestamo.js`
- `src/prestamos/ListaPrestamos.js`
- `src/prestamos/ModalPagos.js`
- `src/prestamos/ModuloPrestamos.js`
- `src/prestamos/NuevoPrestamo.js`

#### ✅ Caja
- `src/caja/Cuentas.js`
- `src/caja/ModuloCaja.js`
- `src/caja/MovimientosCaja.js`
- `src/caja/NuevoMovimiento.js`
- `src/caja/ResumenCaja.js`

#### ✅ Otros
- `src/MainLayout.js`
- `src/home/Home.js`

### 🚀 Cómo Cambiar la URL del Backend

Para cambiar la URL del backend globalmente:

1. **Desarrollo Local:** Editar el archivo `.env`
   ```bash
   REACT_APP_API_URL=http://localhost:4000
   ```

2. **Producción:** Configurar variable de entorno
   ```bash
   REACT_APP_API_URL=https://api.tu-dominio.com
   ```

3. **Docker/Deployment:** Definir en el archivo de configuración del contenedor
   ```dockerfile
   ENV REACT_APP_API_URL=https://api.produccion.com
   ```

### 💡 Uso en Desarrollo

Todos los archivos ya están configurados para usar las funciones helper. Ejemplos:

```javascript
// Antes
const response = await fetch('http://localhost:4000/api/clientes');

// Ahora
const response = await fetch(buildApiUrl('/api/clientes'));

// Para uploads
// Antes
<img src={`http://localhost:4000/uploads/empresa/${logo}`} />

// Ahora
<img src={buildUploadUrl(`empresa/${logo}`)} />
```

### 🔄 Reiniciar Frontend

Después de cambiar variables en `.env`, reinicia el servidor de desarrollo:

```bash
npm start
```

### ✨ Beneficios

1. **Centralización:** Una sola ubicación para cambiar la URL
2. **Flexibilidad:** Fácil cambio entre entornos (desarrollo, staging, producción)
3. **Mantenibilidad:** No más búsqueda y reemplazo manual en múltiples archivos
4. **Configuración por entorno:** Variables de entorno para diferentes despliegues

¡La migración está completa y el sistema ahora tiene URLs centralizadas! 🎉
