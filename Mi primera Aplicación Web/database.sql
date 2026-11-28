-- Script de creación de Base de Datos y Tabla para el proyecto
-- Asignatura: Desarrollo de Software Orientado a la Web (Semana 6)
-- Proyecto: Mi primera aplicación web - Registro de Préstamos de Libros

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS biblioteca CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

-- Seleccionar la base de datos
USE biblioteca;

-- Crear la tabla 'prestamos'
CREATE TABLE IF NOT EXISTS prestamos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    fecha_prestamo DATE NOT NULL,
    fecha_devolucion DATE NOT NULL,
);

-- Inserción de prueba (opcional)
INSERT INTO prestamos (nombre, titulo, fecha_prestamo, fecha_devolucion)
VALUES ('Gabriel García', 'Cien Años de Soledad', '2026-11-24', '2026-12-05');

-- Consulta para verificar registros
SELECT * FROM prestamos;
