// Script para migrar todas las URLs del backend a la configuración centralizada
const fs = require('fs');
const path = require('path');

// Función para buscar y reemplazar texto en un archivo
function replaceInFile(filePath, searchText, replaceText) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(searchText)) {
      const newContent = content.replace(new RegExp(searchText, 'g'), replaceText);
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✅ Actualizado: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ Error al procesar ${filePath}:`, error.message);
    return false;
  }
}

// Función para agregar import si no existe
function addImportIfNeeded(filePath, importStatement) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes('buildApiUrl') && !content.includes('buildUploadUrl')) {
      return false; // No hay URLs que cambiar
    }
    
    if (!content.includes(importStatement)) {
      // Buscar la línea donde agregar el import
      const lines = content.split('\n');
      let insertIndex = 0;
      
      // Buscar el último import de React o la primera línea que no sea import
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('import ')) {
          insertIndex = i + 1;
        } else if (!lines[i].trim() || lines[i].startsWith('//')) {
          continue;
        } else {
          break;
        }
      }
      
      lines.splice(insertIndex, 0, importStatement);
      const newContent = lines.join('\n');
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`📦 Import agregado a: ${filePath}`);
    }
    return true;
  } catch (error) {
    console.error(`❌ Error al agregar import a ${filePath}:`, error.message);
    return false;
  }
}

// Lista de archivos a actualizar con sus tipos de import
const filesToUpdate = [
  // Dashboard
  { file: 'src/dashboard/Dashboard.js', needsApi: true, needsUpload: false },
  
  // Cliente
  { file: 'src/cliente/ListaClientes.js', needsApi: true, needsUpload: false },
  { file: 'src/cliente/AgregarCliente.js', needsApi: true, needsUpload: false },
  { file: 'src/cliente/VerCliente.js', needsApi: true, needsUpload: true },
  
  // Empresa
  { file: 'src/empresa/EmpresaConfig.js', needsApi: true, needsUpload: true },
  { file: 'src/empresa/Plazos.js', needsApi: true, needsUpload: false },
  
  // Home
  { file: 'src/home/Home.js', needsApi: false, needsUpload: true },
  
  // Inventario
  { file: 'src/inventario/AgregarProducto.js', needsApi: true, needsUpload: false },
  { file: 'src/inventario/Categorias.js', needsApi: true, needsUpload: false },
  { file: 'src/inventario/ListaProductos.js', needsApi: true, needsUpload: false },
  { file: 'src/inventario/Ubicaciones.js', needsApi: true, needsUpload: false },
  
  // Préstamos
  { file: 'src/prestamos/DetallePrestamo.js', needsApi: true, needsUpload: false },
  { file: 'src/prestamos/ListaPrestamos.js', needsApi: true, needsUpload: false },
  { file: 'src/prestamos/ModalPagos.js', needsApi: true, needsUpload: false },
  { file: 'src/prestamos/ModuloPrestamos.js', needsApi: true, needsUpload: false },
  { file: 'src/prestamos/NuevoPrestamo.js', needsApi: true, needsUpload: false },
  
  // Caja
  { file: 'src/caja/Cuentas.js', needsApi: true, needsUpload: false },
  { file: 'src/caja/ModuloCaja.js', needsApi: true, needsUpload: false },
  { file: 'src/caja/MovimientosCaja.js', needsApi: true, needsUpload: false },
  { file: 'src/caja/NuevoMovimiento.js', needsApi: true, needsUpload: false },
  { file: 'src/caja/ResumenCaja.js', needsApi: true, needsUpload: false },
  
  // MainLayout
  { file: 'src/MainLayout.js', needsApi: false, needsUpload: true }
];

console.log('🚀 Iniciando migración de URLs...\n');

filesToUpdate.forEach(({ file, needsApi, needsUpload }) => {
  const fullPath = path.join(__dirname, file);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Archivo no encontrado: ${file}`);
    return;
  }
  
  let needsImport = false;
  
  // Reemplazar URLs de API
  if (needsApi) {
    const apiReplaced = replaceInFile(
      fullPath, 
      'http://localhost:4000/api', 
      'buildApiUrl(\'/api'
    );
    if (apiReplaced) {
      needsImport = true;
      // Cerrar paréntesis en las URLs
      const content = fs.readFileSync(fullPath, 'utf8');
      const fixedContent = content.replace(
        /buildApiUrl\('\/api([^']+)'\)/g,
        'buildApiUrl(\'/api$1\')'
      );
      fs.writeFileSync(fullPath, fixedContent, 'utf8');
    }
  }
  
  // Reemplazar URLs de uploads
  if (needsUpload) {
    const uploadReplaced = replaceInFile(
      fullPath,
      'http://localhost:4000/uploads/',
      'buildUploadUrl(\''
    );
    if (uploadReplaced) {
      needsImport = true;
      // Cerrar paréntesis en las URLs de uploads
      const content = fs.readFileSync(fullPath, 'utf8');
      const fixedContent = content.replace(
        /buildUploadUrl\('([^']+)'\)/g,
        'buildUploadUrl(\'$1\')'
      );
      fs.writeFileSync(fullPath, fixedContent, 'utf8');
    }
  }
  
  // Agregar import si es necesario
  if (needsImport) {
    const imports = [];
    if (needsApi) imports.push('buildApiUrl');
    if (needsUpload) imports.push('buildUploadUrl');
    const importStatement = `import { ${imports.join(', ')} } from '../config/api';`;
    addImportIfNeeded(fullPath, importStatement);
  }
});

console.log('\n✨ Migración completada!');
