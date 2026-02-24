-- Migration para agregar tipo 'transferencia' a movimientos_caja
-- Fecha: 2025-07-30
-- Descripción: Permite registrar préstamos como transferencias en lugar de gastos

-- Modificar el ENUM para incluir 'transferencia'
ALTER TABLE movimientos_caja 
MODIFY COLUMN tipo ENUM('ingreso', 'gasto', 'transferencia') NOT NULL;

-- Actualizar los registros existentes de préstamos otorgados para que sean transferencias
UPDATE movimientos_caja 
SET tipo = 'transferencia' 
WHERE concepto = 'Préstamo otorgado' AND tipo = 'gasto';

-- Comentario: 
-- Después de esta migración, los préstamos se registrarán como transferencias,
-- no como gastos, manteniendo la separación conceptual correcta.
