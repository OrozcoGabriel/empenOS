# 🏦 Módulo de Caja - empenOS

## Descripción General

El módulo de caja es una funcionalidad integral para el manejo de efectivo, ingresos, gastos y cuentas de la empresa de empeños. Permite un control detallado de todos los movimientos financieros.

## 🚀 Funcionalidades Implementadas

### ✅ Completadas

1. **Gestión de Cuentas**
   - Crear, editar y visualizar cuentas
   - Tipos: Efectivo, Banco, Préstamos, Capital
   - Saldos en tiempo real
   - Historial de saldos

2. **Registro de Movimientos**
   - Ingresos y gastos categorizados
   - Conceptos predefinidos y personalizados
   - Referencias (facturas, recibos)
   - Relación con clientes y préstamos

3. **Resumen y Dashboard**
   - Resumen diario de caja
   - Balance de ingresos vs gastos
   - Estado de todas las cuentas
   - Conceptos más utilizados

4. **Filtros y Reportes**
   - Filtros por fecha, tipo, cuenta
   - Exportación a CSV
   - Visualización de totales

### 🔄 Backend - API Endpoints

```
GET /api/caja/cuentas/empresa/:id_empresa          # Obtener cuentas
POST /api/caja/cuentas                             # Crear cuenta
PUT /api/caja/cuentas/:id                          # Actualizar cuenta

GET /api/caja/movimientos/empresa/:id_empresa      # Obtener movimientos
POST /api/caja/movimientos                         # Crear movimiento

GET /api/caja/resumen/empresa/:id_empresa          # Resumen de caja
```

### 🎨 Frontend - Componentes

```
src/caja/
├── ModuloCaja.js           # Componente principal
├── ResumenCaja.js          # Dashboard y resumen
├── MovimientosCaja.js      # Lista y filtros de movimientos
├── NuevoMovimiento.js      # Formulario para registrar movimientos
├── Cuentas.js              # Gestión de cuentas
└── ModuloCaja.css          # Estilos del módulo
```

## 🗄️ Estructura de Base de Datos

### Tablas Principales

1. **cuentas**
   ```sql
   - id, id_empresa, nombre, tipo
   - saldo, saldoInicial, descripcion
   - fechaCreacion, activa
   ```

2. **movimientos_caja**
   ```sql
   - id, id_empresa, id_cuenta, tipo
   - monto, concepto, descripcion, referencia
   - id_prestamo, id_cliente, fecha, usuario
   ```

3. **conceptos_caja**
   ```sql
   - id, id_empresa, nombre, tipo, categoria, activo
   ```

4. **arqueos_caja** (control)
   ```sql
   - id, id_empresa, id_cuenta
   - saldo_sistema, saldo_fisico, diferencia
   - observaciones, fecha, usuario
   ```

## 📦 Instalación y Configuración

### 1. Base de Datos
```bash
# Ejecutar el script SQL completo
mysql -u root -p empenOS < backend/sql/database_complete.sql
```

### 2. Backend
```bash
# Ya está integrado en el backend principal
# Las rutas se cargan automáticamente en index.js
```

### 3. Frontend
```bash
# Los componentes están listos
# Se integran automáticamente en MainLayout.js
```

## 🎯 Casos de Uso Principales

### 1. Flujo de Caja Diario
1. **Inicio del día**: Verificar saldos iniciales
2. **Registrar ingresos**: Pagos de clientes, intereses
3. **Registrar gastos**: Préstamos otorgados, gastos operativos
4. **Fin del día**: Revisar balance y arqueo

### 2. Otorgar Préstamo
1. Cliente solicita préstamo
2. Se registra **gasto** en cuenta de préstamos
3. Se disminuye el saldo de la cuenta
4. Se vincula con el cliente y préstamo

### 3. Pago de Cliente
1. Cliente realiza pago (capital + intereses)
2. Se registra **ingreso** 
3. Se aumenta el saldo de la cuenta
4. Se vincula con el cliente y préstamo

## 🔧 Próximas Funcionalidades

### 🚧 Por Desarrollar

1. **Integración con Préstamos**
   - Auto-registro al otorgar préstamo
   - Auto-registro al recibir pagos
   - Cálculo automático de intereses

2. **Arqueos de Caja**
   - Comparación saldo físico vs sistema
   - Control de diferencias
   - Reportes de arqueo

3. **Reportes Avanzados**
   - Flujo de caja mensual
   - Análisis de tendencias
   - Proyecciones financieras

4. **Integración Bancaria**
   - Conciliación bancaria
   - Importación de movimientos
   - Estados de cuenta

## 💡 Conceptos Predefinidos

El sistema incluye conceptos comunes que se crean automáticamente:

### Ingresos
- Pago de intereses
- Pago de capital  
- Desempeño de prenda
- Aporte de capital
- Venta de artículo

### Gastos
- Préstamo otorgado
- Gastos de oficina
- Servicios públicos
- Retiro de capital
- Gastos operativos

## 🔒 Seguridad y Control

- Todos los movimientos son inmutables (no se pueden editar/eliminar)
- Auditoría completa con fecha y usuario
- Validaciones de saldo antes de movimientos
- Transacciones atómicas para consistencia

## 🎨 Diseño y UX

- Interface intuitiva con navegación por pestañas
- Colores diferenciados (verde=ingresos, rojo=gastos)
- Formularios con conceptos rápidos
- Responsive design para móviles
- Animaciones suaves y feedback visual

---

**¡El módulo de caja está listo para usar!** 🎉

Para cualquier duda o mejora, revisar el código en los archivos correspondientes.
