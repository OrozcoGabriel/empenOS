# Script de PowerShell para migrar URLs del backend
param(
    [string]$FrontendPath = "c:\Users\orozc\Documents\PROYECTOS\empenOS\frontend\src"
)

Write-Host "🚀 Iniciando migración masiva de URLs..." -ForegroundColor Green

# Función para reemplazar texto en archivo
function Replace-InFile {
    param($FilePath, $SearchText, $ReplaceText)
    
    if (Test-Path $FilePath) {
        $content = Get-Content $FilePath -Raw
        if ($content -match [regex]::Escape($SearchText)) {
            $newContent = $content -replace [regex]::Escape($SearchText), $ReplaceText
            Set-Content $FilePath $newContent -NoNewline
            Write-Host "✅ Actualizado: $FilePath" -ForegroundColor Yellow
            return $true
        }
    }
    return $false
}

# Función para agregar import
function Add-Import {
    param($FilePath, $ImportLine)
    
    if (Test-Path $FilePath) {
        $content = Get-Content $FilePath
        if ($content -notmatch "buildApiUrl|buildUploadUrl") {
            return $false
        }
        
        if ($content -notmatch [regex]::Escape($ImportLine)) {
            # Buscar donde insertar el import
            $insertIndex = 0
            for ($i = 0; $i -lt $content.Length; $i++) {
                if ($content[$i] -match "^import ") {
                    $insertIndex = $i + 1
                } elseif ($content[$i] -notmatch "^\s*$" -and $content[$i] -notmatch "^//") {
                    break
                }
            }
            
            $newContent = @()
            $newContent += $content[0..($insertIndex-1)]
            $newContent += $ImportLine
            $newContent += $content[$insertIndex..($content.Length-1)]
            
            Set-Content $FilePath $newContent
            Write-Host "📦 Import agregado a: $FilePath" -ForegroundColor Cyan
        }
        return $true
    }
    return $false
}

# Lista de archivos y configuraciones
$filesToUpdate = @(
    @{ Path = "MainLayout.js"; NeedsApi = $false; NeedsUpload = $true },
    @{ Path = "home\Home.js"; NeedsApi = $false; NeedsUpload = $true },
    @{ Path = "empresa\EmpresaConfig.js"; NeedsApi = $true; NeedsUpload = $true },
    @{ Path = "empresa\Plazos.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "inventario\AgregarProducto.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "inventario\Categorias.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "inventario\ListaProductos.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "inventario\Ubicaciones.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "prestamos\DetallePrestamo.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "prestamos\ListaPrestamos.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "prestamos\ModalPagos.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "prestamos\ModuloPrestamos.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "prestamos\NuevoPrestamo.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "caja\Cuentas.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "caja\ModuloCaja.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "caja\MovimientosCaja.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "caja\NuevoMovimiento.js"; NeedsApi = $true; NeedsUpload = $false },
    @{ Path = "caja\ResumenCaja.js"; NeedsApi = $true; NeedsUpload = $false }
)

foreach ($file in $filesToUpdate) {
    $fullPath = Join-Path $FrontendPath $file.Path
    $needsImport = $false
    
    Write-Host "Procesando: $($file.Path)" -ForegroundColor Blue
    
    # Reemplazar URLs de API
    if ($file.NeedsApi) {
        $replaced = Replace-InFile $fullPath "http://localhost:4000/api" "buildApiUrl('/api"
        if ($replaced) {
            $needsImport = $true
            # Cerrar paréntesis
            $content = Get-Content $fullPath -Raw
            $content = $content -replace "buildApiUrl\('/api([^']+)'\)", "buildApiUrl('/api`$1')"
            Set-Content $fullPath $content -NoNewline
        }
    }
    
    # Reemplazar URLs de uploads
    if ($file.NeedsUpload) {
        $replaced = Replace-InFile $fullPath "http://localhost:4000/uploads/" "buildUploadUrl('"
        if ($replaced) {
            $needsImport = $true
            # Cerrar paréntesis para uploads
            $content = Get-Content $fullPath -Raw
            $content = $content -replace "buildUploadUrl\('([^']+)'\)", "buildUploadUrl('`$1')"
            Set-Content $fullPath $content -NoNewline
        }
    }
    
    # Agregar import si es necesario
    if ($needsImport) {
        $imports = @()
        if ($file.NeedsApi) { $imports += "buildApiUrl" }
        if ($file.NeedsUpload) { $imports += "buildUploadUrl" }
        $importLine = "import { $($imports -join ', ') } from '../config/api';"
        Add-Import $fullPath $importLine
    }
}

Write-Host "✨ Migración completada!" -ForegroundColor Green
Write-Host "📝 Recuerda verificar los archivos y probar la aplicación." -ForegroundColor Yellow
