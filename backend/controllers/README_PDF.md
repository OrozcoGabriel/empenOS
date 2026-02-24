# Controlador de PDF - Generación de Boletas

## Descripción
Este controlador permite generar PDFs de boletas de préstamos usando la plantilla `Boleta_Base.pdf` como base y completándola con información de la base de datos.

## Funcionalidades

### 1. Obtener información del préstamo
- **Endpoint**: `GET /api/pdf/prestamo/:id_prestamo/info`
- **Descripción**: Obtiene información básica del préstamo para confirmar antes de generar el PDF
- **Respuesta**:
```json
{
  "id": 1,
  "folio": "PRES-2025-0001",
  "fecha_emision": "2025-07-23",
  "estado": "vigente",
  "cliente": "Juan Pérez García",
  "empresa": "La casa que mas presta"
}
```

### 2. Generar y descargar boleta PDF
- **Endpoint**: `GET /api/pdf/prestamo/:id_prestamo/boleta/descargar`
- **Descripción**: Genera un PDF completo de la boleta y lo descarga automáticamente
- **Headers de respuesta**:
  - `Content-Type`: `application/pdf`
  - `Content-Disposition`: `attachment; filename="Boleta_PRES-2025-0001.pdf"`

### 3. Previsualizar boleta PDF
- **Endpoint**: `GET /api/pdf/prestamo/:id_prestamo/boleta/preview`
- **Descripción**: Genera un PDF completo de la boleta para visualización en el navegador
- **Headers de respuesta**:
  - `Content-Type`: `application/pdf`
  - `Content-Disposition`: `inline`

## Información incluida en la boleta

La boleta generada incluye toda la información relevante del préstamo:

### Información de la empresa
- Nombre de la empresa
- Domicilio completo
- RFC
- Datos de contacto

### Información del cliente
- Nombre completo
- Teléfono
- Dirección completa

### Información del artículo
- Categoría
- Ubicación de almacenamiento
- Descripción detallada del artículo

### Información financiera
- Precio del artículo
- Avalúo
- Intereses
- Almacenaje
- IVA
- **Total del préstamo**

### Condiciones del préstamo
- Tipo de plazo
- Días del plazo
- Fecha de emisión
- Fecha de vencimiento
- Fecha de comercialización
- Estado actual

### Datos adicionales
- Folio único del préstamo
- Fecha de generación
- Observaciones (si existen)

## Dependencias utilizadas

- **pdf-lib**: Para manipular y generar PDFs
- **fs/promises**: Para leer la plantilla base
- **path**: Para manejo de rutas de archivos

## Uso desde el frontend

```javascript
// Obtener información del préstamo
const info = await fetch(`/api/pdf/prestamo/${id_prestamo}/info`);

// Descargar boleta
window.open(`/api/pdf/prestamo/${id_prestamo}/boleta/descargar`);

// Previsualizar boleta
window.open(`/api/pdf/prestamo/${id_prestamo}/boleta/preview`);
```

## Manejo de errores

- **404**: Préstamo no encontrado
- **500**: Error interno del servidor (problema con plantilla PDF, base de datos, etc.)

## Notas técnicas

1. **Plantilla base**: El archivo `Boleta_Base.pdf` debe existir en `backend/plantillas/`
2. **Coordenadas**: Las coordenadas de posicionamiento del texto pueden necesitar ajustes según el diseño de tu plantilla
3. **Fuentes**: Utiliza fuentes estándar (Helvetica, Helvetica-Bold) para compatibilidad
4. **Formato de moneda**: Los montos se formatean en pesos mexicanos (MXN)
5. **Formato de fecha**: Las fechas se muestran en formato DD/MM/YYYY

## Posibles mejoras futuras

1. Agregar códigos QR con información del préstamo
2. Incluir logo de la empresa en el PDF
3. Soporte para plantillas personalizadas por empresa
4. Generación de reportes en lote
5. Firma digital de las boletas
