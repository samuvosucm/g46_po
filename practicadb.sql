-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 07-12-2025 a las 22:52:25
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
-- Base de datos: `practicadb`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `concesionarios`
--

CREATE TABLE `concesionarios` (
  `id_concesionario` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `ciudad` varchar(100) NOT NULL,
  `direccion` varchar(255) NOT NULL,
  `telefono_contacto` varchar(20) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `concesionarios`
--

INSERT INTO `concesionarios` (`id_concesionario`, `nombre`, `ciudad`, `direccion`, `telefono_contacto`, `activo`) VALUES
(153, 'Concesionario Madrid Centro', 'Madrid', 'Calle Gran Vía 45', '644430223', 1),
(154, 'Concesionario Barcelona Norte', 'Barcelona', 'Avenida Diagonal 200', '644430223', 1),
(155, 'Concesionario Valencia Sur', 'Valencia', 'Calle Colón 15', '644430224', 1),
(156, 'Concesionario Sevilla Este', 'Sevilla', 'Avenida de Andalucía 30', '644430225', 1),
(157, 'Concesionario Bilbao Norte', 'Bilbao', 'Calle Gran Vía 100', '644430226', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reservas`
--

CREATE TABLE `reservas` (
  `id_reserva` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_vehiculo` int(11) NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime NOT NULL,
  `estado` enum('activa','finalizada','cancelada') NOT NULL DEFAULT 'activa',
  `kilometros_recorridos` int(11) DEFAULT NULL,
  `incidencias_reportadas` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reservas`
--

INSERT INTO `reservas` (`id_reserva`, `id_usuario`, `id_vehiculo`, `fecha_inicio`, `fecha_fin`, `estado`, `kilometros_recorridos`, `incidencias_reportadas`) VALUES
(27, 86, 137, '2025-12-07 22:43:00', '2025-12-16 22:43:00', 'activa', NULL, NULL),
(28, 86, 144, '2025-12-02 22:43:00', '2025-12-05 22:43:00', 'finalizada', 75, '0');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `contrasena` varchar(255) DEFAULT NULL,
  `rol` enum('empleado','admin') NOT NULL DEFAULT 'empleado',
  `telefono` varchar(20) DEFAULT NULL,
  `id_concesionario` int(11) DEFAULT NULL,
  `preferencias_accesibilidad` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`preferencias_accesibilidad`)),
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `correo`, `contrasena`, `rol`, `telefono`, `id_concesionario`, `preferencias_accesibilidad`, `activo`) VALUES
(86, 'Samuel Perez Vos', 'empleado@ucm.es', '$2b$10$ewRc.8elAAdXl6Bt43z5ZeFtu4HvLow8dXKxTr9w1bB83wlDlGxxy', 'empleado', '', 153, NULL, 1),
(87, 'Samuel Perez Vos', 'admin@ucm.es', '$2b$10$M1aNG6Rr6sV1VUwK.dnyVeM4NLEFJ0l7oeQjkqLjDZU358RJDiHrW', 'admin', '', NULL, NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `vehiculos`
--

CREATE TABLE `vehiculos` (
  `id_vehiculo` int(11) NOT NULL,
  `matricula` varchar(20) NOT NULL,
  `marca` varchar(50) NOT NULL,
  `modelo` varchar(50) NOT NULL,
  `anio_matriculacion` year(4) NOT NULL,
  `numero_plazas` int(11) NOT NULL,
  `autonomia_km` int(11) DEFAULT NULL,
  `color` varchar(30) DEFAULT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `estado` enum('disponible','reservado','mantenimiento') NOT NULL DEFAULT 'disponible',
  `id_concesionario` int(11) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `vehiculos`
--

INSERT INTO `vehiculos` (`id_vehiculo`, `matricula`, `marca`, `modelo`, `anio_matriculacion`, `numero_plazas`, `autonomia_km`, `color`, `imagen`, `estado`, `id_concesionario`, `activo`) VALUES
(137, '1234ABC', 'Tesla', 'Model 3', '2015', 6, 349, 'Gris', '/img/1765143488946-byd_seal1.png', 'reservado', 153, 1),
(138, '5678DEF', 'Renault', 'Zoe', '2021', 5, 300, 'Negro', '/img/1765143494909-byd_seal2.png', 'disponible', 153, 1),
(139, '9101GHI', 'BMW', 'i3', '2020', 4, 250, 'Blanco', '/img/1765143500438-byd_seal3.png', 'disponible', 155, 1),
(140, '1121JKL', 'Nissan', 'Leaf', '2019', 5, 270, 'Negro', '/img/1765143510831-tesla1.png', 'disponible', 153, 1),
(141, '3141MNO', 'Hyundai', 'Kona EV', '2021', 5, 400, 'Blanco', '/img/1765143520073-volvo1.png', 'disponible', 154, 1),
(142, '5161PQR', 'Volkswagen', 'ID.3', '2022', 5, 350, 'Amarillo', '/img/1765143528841-volvo3.png', 'disponible', 156, 1),
(143, '7181STU', 'Audi', 'e-tron', '2021', 5, 450, 'Plateado', '/img/1765143536104-tesla3.png', 'disponible', 155, 1),
(144, '9202VWX', 'Mercedes', 'EQC', '2022', 5, 420, 'Rojo', '/img/1765143547401-VW4.png', 'reservado', 153, 1),
(145, '1222YZA', 'Porsche', 'Taycan', '2021', 4, 450, 'Rojo', '/img/1765143556223-VW4.png', 'disponible', 153, 1),
(146, '3242BCD', 'Kia', 'EV6', '2022', 5, 500, 'Azul', '/img/1765143565431-volvo1.png', 'disponible', 156, 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `concesionarios`
--
ALTER TABLE `concesionarios`
  ADD PRIMARY KEY (`id_concesionario`);

--
-- Indices de la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD PRIMARY KEY (`id_reserva`),
  ADD KEY `fk_reserva_usuario` (`id_usuario`),
  ADD KEY `fk_reserva_vehiculo` (`id_vehiculo`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `fk_usuario_concesionario` (`id_concesionario`);

--
-- Indices de la tabla `vehiculos`
--
ALTER TABLE `vehiculos`
  ADD PRIMARY KEY (`id_vehiculo`),
  ADD UNIQUE KEY `matricula` (`matricula`),
  ADD KEY `fk_vehiculo_concesionario` (`id_concesionario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `concesionarios`
--
ALTER TABLE `concesionarios`
  MODIFY `id_concesionario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=158;

--
-- AUTO_INCREMENT de la tabla `reservas`
--
ALTER TABLE `reservas`
  MODIFY `id_reserva` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT de la tabla `vehiculos`
--
ALTER TABLE `vehiculos`
  MODIFY `id_vehiculo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=147;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD CONSTRAINT `fk_reserva_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reserva_vehiculo` FOREIGN KEY (`id_vehiculo`) REFERENCES `vehiculos` (`id_vehiculo`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuario_concesionario` FOREIGN KEY (`id_concesionario`) REFERENCES `concesionarios` (`id_concesionario`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `vehiculos`
--
ALTER TABLE `vehiculos`
  ADD CONSTRAINT `fk_vehiculo_concesionario` FOREIGN KEY (`id_concesionario`) REFERENCES `concesionarios` (`id_concesionario`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
