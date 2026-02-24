-- Migration Script: Nueva estructura de cuentas
-- Fecha: 2025-07-30
-- Descripción: Migra de 4 cuentas básicas a 6 cuentas especializadas

-- 1. Primero actualizar la estructura de la tabla cuentas
ALTER TABLE `cuentas` 
MODIFY `tipo` enum('caja_chica','caja_fuerte','banco','prestamos','utilidades','gastos') NOT NULL;

-- 2. Actualizar tipos de cuentas existentes
UPDATE cuentas SET tipo = 'caja_chica' WHERE tipo = 'efectivo';
UPDATE cuentas SET tipo = 'caja_chica' WHERE tipo = 'capital'; -- El capital inicial pasa a caja chica

-- 3. Para cada empresa existente, crear las nuevas cuentas faltantes
INSERT INTO cuentas (id_empresa, nombre, tipo, saldo, saldoInicial, descripcion, fechaCreacion)
SELECT 
    e.id,
    'Caja fuerte',
    'caja_fuerte',
    0.00,
    0.00,
    'Efectivo en bóveda/caja fuerte',
    NOW()
FROM empresas e
WHERE NOT EXISTS (
    SELECT 1 FROM cuentas c WHERE c.id_empresa = e.id AND c.tipo = 'caja_fuerte'
);

INSERT INTO cuentas (id_empresa, nombre, tipo, saldo, saldoInicial, descripcion, fechaCreacion)
SELECT 
    e.id,
    'Utilidades',
    'utilidades',
    0.00,
    0.00,
    'Ganancias por intereses y servicios',
    NOW()
FROM empresas e
WHERE NOT EXISTS (
    SELECT 1 FROM cuentas c WHERE c.id_empresa = e.id AND c.tipo = 'utilidades'
);

INSERT INTO cuentas (id_empresa, nombre, tipo, saldo, saldoInicial, descripcion, fechaCreacion)
SELECT 
    e.id,
    'Gastos operativos',
    'gastos',
    0.00,
    0.00,
    'Gastos de operación de la empresa',
    NOW()
FROM empresas e
WHERE NOT EXISTS (
    SELECT 1 FROM cuentas c WHERE c.id_empresa = e.id AND c.tipo = 'gastos'
);

-- 4. Actualizar nombres y descripciones de cuentas existentes para mayor claridad
UPDATE cuentas SET 
    nombre = 'Caja chica',
    descripcion = 'Efectivo disponible en mostrador'
WHERE tipo = 'caja_chica' AND nombre != 'Caja chica';

UPDATE cuentas SET 
    nombre = 'Banco principal',
    descripcion = 'Dinero en cuentas bancarias'
WHERE tipo = 'banco' AND nombre != 'Banco principal';

UPDATE cuentas SET 
    nombre = 'Préstamos activos',
    descripcion = 'Capital prestado pendiente de recuperar'
WHERE tipo = 'prestamos' AND nombre != 'Préstamos activos';

-- 5. Verificar que todas las empresas tengan las 6 cuentas
SELECT 
    e.id as empresa_id,
    e.nombre as empresa_nombre,
    COUNT(c.id) as total_cuentas,
    GROUP_CONCAT(c.tipo ORDER BY c.tipo) as tipos_cuentas
FROM empresas e
LEFT JOIN cuentas c ON e.id = c.id_empresa AND c.activa = 1
GROUP BY e.id, e.nombre
HAVING COUNT(c.id) != 6
ORDER BY e.id;

-- Si la consulta anterior devuelve resultados, significa que faltan cuentas por crear
