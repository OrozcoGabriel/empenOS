# Módulo de Préstamos - empenOS

## Descripción
Este módulo maneja todo el sistema de préstamos prendarios, incluyendo la creación, seguimiento, pagos y gestión de préstamos.

## Funcionalidades

### 1. Creación de Préstamos
- Selección de cliente existente con historial
- Configuración de plazo, ubicación y categoría
- Descripción y precio del artículo
- Cálculo automático de costos (avalúo, intereses, almacenaje, IVA)
- Generación automática de folio
- Foto opcional del artículo

### 2. Gestión de Préstamos
- Lista de préstamos con filtros por:
  - Estado (vigente, pagado, perdido, vendido)
  - Cliente
  - Categoría
  - Rango de fechas
- Vista detallada de cada préstamo
- Seguimiento de vencimientos

### 3. Operaciones de Préstamo
- **Pagos**: Registro de pagos parciales o totales
- **Refrendo**: Extensión del plazo del préstamo
- **Cambio de estado**: Marcar como perdido o vendido

### 4. Alertas y Notificaciones
- Alertas automáticas de préstamos que vencen hoy
- Indicadores visuales de días de vencimiento
- Historial completo de cada cliente

## Estructura de Archivos

```
prestamos/
├── ModuloPrestamos.js      # Componente principal
├── ModuloPrestamos.css     # Estilos del módulo
├── ListaPrestamos.js       # Lista y filtros de préstamos
├── NuevoPrestamo.js        # Formulario para crear préstamos
├── DetallePrestamo.js      # Vista detallada y operaciones
├── AlertasVencimiento.js   # Componente de alertas
└── README.md              # Este archivo
```

## Estados del Préstamo

1. **Vigente**: Préstamo activo, dentro del plazo
2. **Pagado**: Préstamo liquidado por el cliente
3. **Perdido**: Artículo perdido o no recuperado
4. **Vendido**: Artículo vendido después del vencimiento

## Cálculo de Costos

Los costos se calculan automáticamente basándose en la configuración de plazos:

- **Préstamo**: Precio del artículo
- **Avalúo**: Precio × % valor comercial
- **Intereses**: Precio × % interés
- **Almacenaje**: Precio × % almacenamiento o cantidad fija
- **IVA**: (Intereses + Almacenaje) × % IVA
- **Refrendo**: IVA + Intereses + Almacenaje
- **TOTAL**: Préstamo + Intereses + IVA

## Integración con Caja

El módulo está integrado con el sistema de caja para:
- Registro automático de préstamos otorgados
- Registro de pagos recibidos
- Registro de refrendos
- Trazabilidad completa de movimientos

## Folios Automáticos

Los préstamos reciben folios automáticos con formato:
`PRES-YYYY-NNNN`

Ejemplo: `PRES-2025-0001`

## Reportes Disponibles

- Préstamos por estado
- Préstamos por cliente
- Préstamos por categoría
- Préstamos por rango de fechas
- Préstamos vencidos
- Historial de cliente

## Próximas Funcionalidades

- Impresión de tickets de préstamo
- Notificaciones automáticas por SMS/Email
- Reportes avanzados con gráficos
- Integración con códigos QR
- Módulo de subastas para artículos perdidos
