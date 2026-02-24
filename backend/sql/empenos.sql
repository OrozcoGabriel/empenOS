-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 30-07-2025 a las 18:35:40
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `empenos`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `arqueos_caja`
--

CREATE TABLE `arqueos_caja` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `id_cuenta` int(11) NOT NULL,
  `saldo_sistema` decimal(10,2) NOT NULL,
  `saldo_fisico` decimal(10,2) NOT NULL,
  `diferencia` decimal(10,2) GENERATED ALWAYS AS (`saldo_fisico` - `saldo_sistema`) STORED,
  `observaciones` text DEFAULT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `usuario` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activa` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `id_empresa`, `nombre`, `descripcion`, `fechaCreacion`, `activa`) VALUES
(1, 2, 'Joyeria', NULL, '2025-07-10 13:19:37', 1),
(2, 2, 'MOTOS', NULL, '2025-07-10 13:19:48', 1),
(3, 2, 'HERRAMIENTA', NULL, '2025-07-10 13:19:58', 1),
(4, 2, 'TV', NULL, '2025-07-10 13:20:04', 1),
(5, 2, 'ACCESORIOS', NULL, '2025-07-10 13:20:14', 1),
(6, 2, 'AUTOS', NULL, '2025-07-10 13:20:19', 1),
(7, 2, 'CELULARES', NULL, '2025-07-10 13:20:24', 1),
(8, 2, 'LAPTOP Y COMPUTADORA', NULL, '2025-07-10 13:20:34', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `apellidoPaterno` varchar(50) NOT NULL,
  `apellidoMaterno` varchar(50) DEFAULT NULL,
  `telPrincipal` varchar(20) DEFAULT NULL,
  `telSecundario` varchar(20) DEFAULT NULL,
  `calle` varchar(100) DEFAULT NULL,
  `numero` varchar(10) DEFAULT NULL,
  `colonia` varchar(100) DEFAULT NULL,
  `cp` varchar(10) DEFAULT NULL,
  `ciudad` varchar(50) DEFAULT NULL,
  `estado` varchar(50) DEFAULT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `adicional` varchar(50) DEFAULT NULL,
  `domicilioAdicional1` varchar(100) DEFAULT NULL,
  `adicional2` varchar(50) DEFAULT NULL,
  `domicilioAdicional2` varchar(100) DEFAULT NULL,
  `identificacion` text DEFAULT NULL,
  `comprobante` text DEFAULT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activo` tinyint(1) DEFAULT 1,
  `notas` varchar(150) NOT NULL,
  `publicidad` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `id_empresa`, `nombres`, `apellidoPaterno`, `apellidoMaterno`, `telPrincipal`, `telSecundario`, `calle`, `numero`, `colonia`, `cp`, `ciudad`, `estado`, `correo`, `adicional`, `domicilioAdicional1`, `adicional2`, `domicilioAdicional2`, `identificacion`, `comprobante`, `fechaCreacion`, `activo`, `notas`, `publicidad`) VALUES
(1, 2, 'JOSE ALEJANDRO', 'MARTINEZ', 'GARCIA', '4341059889', '', 'ATENAS', '176', 'AMPLIACION VALLEQUIETO', '58066', 'MORELIA', 'MICHOACAN', 'CEPRA.ALEJANDRO@GMAIL.COM', '', '', '', '', '[\"INE_1_1.jpg\"]', '[\"DOM_1_1.pdf\"]', '2025-07-23 13:22:39', 1, '', '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `conceptos_caja`
--

CREATE TABLE `conceptos_caja` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `tipo` enum('ingreso','gasto') NOT NULL,
  `categoria` varchar(50) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cuentas`
--

CREATE TABLE `cuentas` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `tipo` enum('caja_chica','caja_fuerte','banco','prestamos','utilidades','gastos') NOT NULL,
  `saldo` decimal(10,2) DEFAULT 0.00,
  `saldoInicial` decimal(10,2) DEFAULT 0.00,
  `descripcion` text DEFAULT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activa` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cuentas`
--

INSERT INTO `cuentas` (`id`, `id_empresa`, `nombre`, `tipo`, `saldo`, `saldoInicial`, `descripcion`, `fechaCreacion`, `activa`) VALUES
(1, 1, 'Caja chica', 'caja_chica', 0.00, 0.00, 'Efectivo disponible en caja', '2025-07-10 12:58:22', 1),
(2, 1, 'Préstamos activos', 'prestamos', 0.00, 0.00, 'Capital prestado pendiente de recuperar', '2025-07-10 12:58:22', 1),
(3, 1, 'Banco Principal', 'banco', 0.00, 0.00, 'Capital de trabajo de la empresa', '2025-07-10 12:58:22', 1),
(4, 2, 'Caja chica', 'caja_chica', 20000.00, 0.00, 'Efectivo disponible en caja', '2025-07-10 12:59:15', 1),
(5, 2, 'Préstamos activos', 'prestamos', 0.00, 0.00, 'Capital prestado pendiente de recuperar', '2025-07-10 12:59:15', 1),
(6, 2, 'Banco Principal', 'banco', 420000.00, 0.00, 'Capital de trabajo de la empresa', '2025-07-10 12:59:15', 1),
(7, 1, 'Caja fuerte', 'caja_fuerte', 0.00, 0.00, 'Efectivo en bóveda/caja fuerte', '2025-07-30 08:57:36', 1),
(8, 2, 'Caja fuerte', 'caja_fuerte', 80000.00, 0.00, 'Efectivo en bóveda/caja fuerte', '2025-07-30 08:57:36', 1),
(10, 1, 'Utilidades', 'utilidades', 0.00, 0.00, 'Ganancias por intereses y servicios', '2025-07-30 08:57:36', 1),
(11, 2, 'Utilidades', 'utilidades', 0.00, 0.00, 'Ganancias por intereses y servicios', '2025-07-30 08:57:36', 1),
(13, 1, 'Gastos operativos', 'gastos', 0.00, 0.00, 'Gastos de operación de la empresa', '2025-07-30 08:57:36', 1),
(14, 2, 'Gastos operativos', 'gastos', 0.00, 0.00, 'Gastos de operación de la empresa', '2025-07-30 08:57:36', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresas`
--

CREATE TABLE `empresas` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `domicilio` text DEFAULT NULL,
  `ciudad` varchar(50) DEFAULT NULL,
  `estado` varchar(50) DEFAULT NULL,
  `cp` varchar(10) DEFAULT NULL,
  `rfc` varchar(20) DEFAULT NULL,
  `url` varchar(255) DEFAULT NULL,
  `consultarEdoCta` tinyint(1) DEFAULT 0,
  `telefonos` varchar(255) DEFAULT NULL,
  `correoContacto` varchar(100) DEFAULT NULL,
  `correoReclamacion` varchar(100) DEFAULT NULL,
  `aux1` varchar(255) DEFAULT NULL,
  `aux2` varchar(255) DEFAULT NULL,
  `aux3` varchar(255) DEFAULT NULL,
  `cuenta` varchar(50) DEFAULT NULL,
  `banco` varchar(100) DEFAULT NULL,
  `contratoFecha` date DEFAULT NULL,
  `contratoNumero` varchar(50) DEFAULT NULL,
  `horarioLVDesdeDia` varchar(20) DEFAULT NULL,
  `horarioLVHastaDia` varchar(20) DEFAULT NULL,
  `horarioLVDesdeHora` time DEFAULT NULL,
  `horarioLVHastaHora` time DEFAULT NULL,
  `horarioSDDesdeDia` varchar(20) DEFAULT NULL,
  `horarioSDHastaDia` varchar(20) DEFAULT NULL,
  `horarioSDDesdeHora` time DEFAULT NULL,
  `horarioSDHastaHora` time DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `empresas`
--

INSERT INTO `empresas` (`id`, `id_usuario`, `nombre`, `domicilio`, `ciudad`, `estado`, `cp`, `rfc`, `url`, `consultarEdoCta`, `telefonos`, `correoContacto`, `correoReclamacion`, `aux1`, `aux2`, `aux3`, `cuenta`, `banco`, `contratoFecha`, `contratoNumero`, `horarioLVDesdeDia`, `horarioLVHastaDia`, `horarioLVDesdeHora`, `horarioLVHastaHora`, `horarioSDDesdeDia`, `horarioSDHastaDia`, `horarioSDDesdeHora`, `horarioSDHastaHora`, `logo`, `fechaCreacion`) VALUES
(1, 2, 'CASA', '', '', '', '', '', '', 0, '', '', '', '', '', '', '', '', '1899-11-30', '', '', '', '00:00:00', '00:00:00', '', '', '00:00:00', '00:00:00', '1752200617716-993564498-logo.png', '2025-07-10 12:58:22'),
(2, 3, 'La casa que mas presta', '', 'Huetamo', 'Michoacan', '', '', 'lacasaquemasporesta.com', 0, '1234567890', '', '', '', '', '', '', '', '1899-11-30', '', '', '', '00:00:00', '00:00:00', '', '', '00:00:00', '00:00:00', '', '2025-07-10 12:59:15');

--
-- Disparadores `empresas`
--
DELIMITER $$
CREATE TRIGGER `crear_conceptos_basicos` AFTER INSERT ON `empresas` FOR EACH ROW BEGIN
  INSERT INTO conceptos_caja (id_empresa, nombre, tipo, categoria) VALUES
  (NEW.id, 'Préstamo otorgado', 'gasto', 'prestamo'),
  (NEW.id, 'Pago de intereses', 'ingreso', 'prestamo'),
  (NEW.id, 'Pago de capital', 'ingreso', 'prestamo'),
  (NEW.id, 'Desempeño de prenda', 'ingreso', 'prestamo'),
  (NEW.id, 'Gastos de oficina', 'gasto', 'operativo'),
  (NEW.id, 'Servicios públicos', 'gasto', 'operativo'),
  (NEW.id, 'Renta', 'gasto', 'operativo'),
  (NEW.id, 'Aporte de capital', 'ingreso', 'capital'),
  (NEW.id, 'Retiro de capital', 'gasto', 'capital'),
  (NEW.id, 'Venta de artículo', 'ingreso', 'venta'),
  (NEW.id, 'Compra de artículo', 'gasto', 'compra');
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `crear_cuentas_basicas` AFTER INSERT ON `empresas` FOR EACH ROW BEGIN
  INSERT INTO cuentas (id_empresa, nombre, tipo, saldo, saldoInicial, descripcion) VALUES
  (NEW.id, 'Caja chica', 'caja_chica', 0.00, 0.00, 'Efectivo disponible en mostrador'),
  (NEW.id, 'Caja fuerte', 'caja_fuerte', 0.00, 0.00, 'Efectivo en bóveda/caja fuerte'),
  (NEW.id, 'Banco principal', 'banco', 0.00, 0.00, 'Dinero en cuentas bancarias'),
  (NEW.id, 'Préstamos activos', 'prestamos', 0.00, 0.00, 'Capital prestado pendiente de recuperar'),
  (NEW.id, 'Utilidades', 'utilidades', 0.00, 0.00, 'Ganancias por intereses y servicios'),
  (NEW.id, 'Gastos operativos', 'gastos', 0.00, 0.00, 'Gastos de operación de la empresa');
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `folios_prestamos`
--

CREATE TABLE `folios_prestamos` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `ultimo_folio` int(11) DEFAULT 0,
  `prefijo` varchar(10) DEFAULT 'PRES'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_prestamos`
--

CREATE TABLE `historial_prestamos` (
  `id` int(11) NOT NULL,
  `id_prestamo` int(11) NOT NULL,
  `estado_anterior` enum('vigente','pagado','perdido','vendido') DEFAULT NULL,
  `estado_nuevo` enum('vigente','pagado','perdido','vendido') DEFAULT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `motivo` text DEFAULT NULL,
  `usuario` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `movimientos_caja`
--

CREATE TABLE `movimientos_caja` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `id_cuenta` int(11) NOT NULL,
  `tipo` enum('ingreso','gasto') NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `concepto` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `referencia` varchar(50) DEFAULT NULL,
  `id_prestamo` int(11) DEFAULT NULL,
  `id_cliente` int(11) DEFAULT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `usuario` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pagos_prestamos`
--

CREATE TABLE `pagos_prestamos` (
  `id` int(11) NOT NULL,
  `id_prestamo` int(11) NOT NULL,
  `monto` decimal(10,2) NOT NULL,
  `tipo` enum('pago_total','pago_parcial','refrendo') NOT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `observaciones` text DEFAULT NULL,
  `usuario` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `plazos`
--

CREATE TABLE `plazos` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `iva` decimal(5,2) DEFAULT 0.00,
  `interes` decimal(5,2) NOT NULL,
  `diasPlazo` int(11) NOT NULL,
  `diasComer` int(11) DEFAULT 0,
  `valorComercial` decimal(5,2) DEFAULT 0.00,
  `almacenamientoPorc` decimal(5,2) DEFAULT 0.00,
  `almacenamientoFijo` decimal(10,0) DEFAULT 0,
  `almacenamientoIva` decimal(5,2) DEFAULT 0.00,
  `moraPorc` decimal(5,2) DEFAULT 0.00,
  `mora$` decimal(10,2) DEFAULT 0.00,
  `cat` decimal(10,2) DEFAULT 0.00,
  `cmt` decimal(10,2) DEFAULT 0.00,
  `cdt` decimal(10,2) DEFAULT 0.00,
  `tia` decimal(10,2) DEFAULT 0.00,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `prestamos`
--

CREATE TABLE `prestamos` (
  `id` int(11) NOT NULL,
  `folio` varchar(20) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `id_cliente` int(11) NOT NULL,
  `id_plazo` int(11) NOT NULL,
  `id_ubicacion` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `descripcion_articulo` text NOT NULL,
  `precio_articulo` decimal(10,2) NOT NULL,
  `avaluo` decimal(10,2) NOT NULL,
  `intereses` decimal(10,2) NOT NULL,
  `almacenaje` decimal(10,2) NOT NULL,
  `iva` decimal(10,2) NOT NULL,
  `refrendo` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `fecha_emision` date NOT NULL,
  `fecha_vencimiento` date NOT NULL,
  `fecha_comercializacion` date NOT NULL,
  `estado` enum('vigente','pagado','perdido','vendido') DEFAULT 'vigente',
  `foto_articulo` varchar(255) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `veces_refrendado` int(11) DEFAULT 0,
  `fecha_creacion` datetime DEFAULT current_timestamp(),
  `fecha_actualizacion` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `usuario_creacion` varchar(50) DEFAULT NULL,
  `id_producto` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Disparadores `prestamos`
--
DELIMITER $$
CREATE TRIGGER `generar_folio_prestamo` BEFORE INSERT ON `prestamos` FOR EACH ROW BEGIN
  DECLARE nuevo_numero INT;
  DECLARE nuevo_folio VARCHAR(20);
  
  -- Obtener el siguiente número de folio
  INSERT INTO folios_prestamos (id_empresa, ultimo_folio)
  VALUES (NEW.id_empresa, 1)
  ON DUPLICATE KEY UPDATE ultimo_folio = ultimo_folio + 1;
  
  SELECT ultimo_folio INTO nuevo_numero
  FROM folios_prestamos
  WHERE id_empresa = NEW.id_empresa;
  
  -- Generar el folio con formato PRES-YYYY-NNNN
  SET nuevo_folio = CONCAT(
    (SELECT COALESCE(prefijo, 'PRES') FROM folios_prestamos WHERE id_empresa = NEW.id_empresa),
    '-',
    YEAR(CURDATE()),
    '-',
    LPAD(nuevo_numero, 4, '0')
  );
  
  SET NEW.folio = nuevo_folio;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `historial_estado_prestamo` AFTER UPDATE ON `prestamos` FOR EACH ROW BEGIN
  IF OLD.estado != NEW.estado THEN
    INSERT INTO historial_prestamos (id_prestamo, estado_anterior, estado_nuevo, usuario)
    VALUES (NEW.id, OLD.estado, NEW.estado, NEW.usuario_creacion);
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `id_ubicacion` int(11) NOT NULL,
  `descripcion` text NOT NULL,
  `costo` decimal(10,2) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ubicaciones`
--

CREATE TABLE `ubicaciones` (
  `id` int(11) NOT NULL,
  `id_empresa` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activa` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ubicaciones`
--

INSERT INTO `ubicaciones` (`id`, `id_empresa`, `nombre`, `descripcion`, `fechaCreacion`, `activa`) VALUES
(1, 2, 'BODEGA GRANDE', '', '2025-07-10 13:20:53', 1),
(2, 2, 'ALMACEN', '', '2025-07-10 13:21:00', 1),
(3, 2, 'BOVEDA', '', '2025-07-10 13:21:07', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `rol` enum('admin','usuario') DEFAULT 'usuario',
  `fechaCreacion` datetime DEFAULT current_timestamp(),
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `password`, `nombre`, `rol`, `fechaCreacion`, `activo`) VALUES
(2, 'Gabo', '$2b$10$ggzxt5zaxeFObOMh3.brYuNwiuXJXsz7mp09K9hJ.dPKfXxyyC3P.', 'Gabriel', 'admin', '2025-07-10 11:54:20', 1),
(3, 'cesarcmp', '$2b$10$gFbPBByeKtkIYD3Mu7UF6ecqN7fPjBiV6/FWpGHrX8UE6tEG9sikq', 'La casa que mas presta', 'usuario', '2025-07-10 12:58:49', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `arqueos_caja`
--
ALTER TABLE `arqueos_caja`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`),
  ADD KEY `idx_cuenta` (`id_cuenta`),
  ADD KEY `idx_fecha` (`fecha`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`),
  ADD KEY `idx_nombres` (`nombres`,`apellidoPaterno`);

--
-- Indices de la tabla `conceptos_caja`
--
ALTER TABLE `conceptos_caja`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`);

--
-- Indices de la tabla `cuentas`
--
ALTER TABLE `cuentas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`);

--
-- Indices de la tabla `empresas`
--
ALTER TABLE `empresas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `folios_prestamos`
--
ALTER TABLE `folios_prestamos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_empresa` (`id_empresa`);

--
-- Indices de la tabla `historial_prestamos`
--
ALTER TABLE `historial_prestamos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_prestamo` (`id_prestamo`),
  ADD KEY `idx_fecha` (`fecha`);

--
-- Indices de la tabla `movimientos_caja`
--
ALTER TABLE `movimientos_caja`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`),
  ADD KEY `idx_cuenta` (`id_cuenta`),
  ADD KEY `idx_fecha` (`fecha`),
  ADD KEY `idx_prestamo` (`id_prestamo`),
  ADD KEY `idx_cliente` (`id_cliente`);

--
-- Indices de la tabla `pagos_prestamos`
--
ALTER TABLE `pagos_prestamos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_prestamo` (`id_prestamo`),
  ADD KEY `idx_fecha` (`fecha`);

--
-- Indices de la tabla `plazos`
--
ALTER TABLE `plazos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`);

--
-- Indices de la tabla `prestamos`
--
ALTER TABLE `prestamos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `folio` (`folio`),
  ADD KEY `idx_folio` (`folio`),
  ADD KEY `idx_empresa` (`id_empresa`),
  ADD KEY `idx_cliente` (`id_cliente`),
  ADD KEY `idx_estado` (`estado`),
  ADD KEY `idx_fecha_vencimiento` (`fecha_vencimiento`),
  ADD KEY `idx_fecha_comercializacion` (`fecha_comercializacion`),
  ADD KEY `id_plazo` (`id_plazo`),
  ADD KEY `id_ubicacion` (`id_ubicacion`),
  ADD KEY `id_categoria` (`id_categoria`),
  ADD KEY `fk_prestamo_producto` (`id_producto`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`),
  ADD KEY `idx_categoria` (`id_categoria`),
  ADD KEY `idx_ubicacion` (`id_ubicacion`);

--
-- Indices de la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa` (`id_empresa`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario` (`usuario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `arqueos_caja`
--
ALTER TABLE `arqueos_caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `conceptos_caja`
--
ALTER TABLE `conceptos_caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `cuentas`
--
ALTER TABLE `cuentas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT de la tabla `empresas`
--
ALTER TABLE `empresas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `folios_prestamos`
--
ALTER TABLE `folios_prestamos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `historial_prestamos`
--
ALTER TABLE `historial_prestamos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `movimientos_caja`
--
ALTER TABLE `movimientos_caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `pagos_prestamos`
--
ALTER TABLE `pagos_prestamos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `plazos`
--
ALTER TABLE `plazos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `prestamos`
--
ALTER TABLE `prestamos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `arqueos_caja`
--
ALTER TABLE `arqueos_caja`
  ADD CONSTRAINT `arqueos_caja_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `arqueos_caja_ibfk_2` FOREIGN KEY (`id_cuenta`) REFERENCES `cuentas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD CONSTRAINT `clientes_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `conceptos_caja`
--
ALTER TABLE `conceptos_caja`
  ADD CONSTRAINT `conceptos_caja_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `cuentas`
--
ALTER TABLE `cuentas`
  ADD CONSTRAINT `cuentas_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `empresas`
--
ALTER TABLE `empresas`
  ADD CONSTRAINT `empresas_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `folios_prestamos`
--
ALTER TABLE `folios_prestamos`
  ADD CONSTRAINT `folios_prestamos_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `historial_prestamos`
--
ALTER TABLE `historial_prestamos`
  ADD CONSTRAINT `historial_prestamos_ibfk_1` FOREIGN KEY (`id_prestamo`) REFERENCES `prestamos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `movimientos_caja`
--
ALTER TABLE `movimientos_caja`
  ADD CONSTRAINT `fk_movimientos_prestamo` FOREIGN KEY (`id_prestamo`) REFERENCES `prestamos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `movimientos_caja_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `movimientos_caja_ibfk_2` FOREIGN KEY (`id_cuenta`) REFERENCES `cuentas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `movimientos_caja_ibfk_3` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `pagos_prestamos`
--
ALTER TABLE `pagos_prestamos`
  ADD CONSTRAINT `pagos_prestamos_ibfk_1` FOREIGN KEY (`id_prestamo`) REFERENCES `prestamos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `plazos`
--
ALTER TABLE `plazos`
  ADD CONSTRAINT `plazos_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `prestamos`
--
ALTER TABLE `prestamos`
  ADD CONSTRAINT `fk_prestamo_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `prestamos_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestamos_ibfk_2` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestamos_ibfk_3` FOREIGN KEY (`id_plazo`) REFERENCES `plazos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestamos_ibfk_4` FOREIGN KEY (`id_ubicacion`) REFERENCES `ubicaciones` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestamos_ibfk_5` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `productos_ibfk_2` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `productos_ibfk_3` FOREIGN KEY (`id_ubicacion`) REFERENCES `ubicaciones` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  ADD CONSTRAINT `ubicaciones_ibfk_1` FOREIGN KEY (`id_empresa`) REFERENCES `empresas` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
