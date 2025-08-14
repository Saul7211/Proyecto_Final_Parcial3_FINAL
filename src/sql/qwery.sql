-- 0) CREAR BASE ------------------------------------------------
CREATE DATABASE IF NOT EXISTS proyecto_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
USE proyecto_db;

-- 1) TABLAS DE CATALOGO ---------------------------------------
CREATE TABLE categoria (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  descripcion   VARCHAR(255),
  estado        TINYINT DEFAULT 1,
  padre_id      INT,
  FOREIGN KEY (padre_id) REFERENCES categoria(id)
) ENGINE=InnoDB;

-- 2) CLIENTES (table-per-type) --------------------------------
CREATE TABLE cliente (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  email        VARCHAR(120) UNIQUE,
  direccion    VARCHAR(200),
  telefono     VARCHAR(40),
  tipo         ENUM('NATURAL','JURIDICA') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE persona_natural (
  id              INT PRIMARY KEY,
  nombres         VARCHAR(80) NOT NULL,
  apellidos       VARCHAR(80) NOT NULL,
  cedula          VARCHAR(20) UNIQUE NOT NULL,
  FOREIGN KEY (id) REFERENCES cliente(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE persona_juridica (
  id                INT PRIMARY KEY,
  razon_social      VARCHAR(120) NOT NULL,
  ruc               VARCHAR(20) UNIQUE NOT NULL,
  representante_legal VARCHAR(120),
  FOREIGN KEY (id) REFERENCES cliente(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3) PRODUCTOS (table-per-type) -------------------------------
CREATE TABLE producto (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  descripcion   TEXT,
  precio_unitario DECIMAL(10,2) NOT NULL,
  stock         INT NOT NULL DEFAULT 0,
  categoria_id  INT,
  tipo          ENUM('FISICO','DIGITAL') NOT NULL,
  FOREIGN KEY (categoria_id) REFERENCES categoria(id)
) ENGINE=InnoDB;

CREATE TABLE producto_fisico (
  id          INT PRIMARY KEY,
  peso        DECIMAL(8,2),
  alto        DECIMAL(8,2),
  ancho       DECIMAL(8,2),
  profundidad DECIMAL(8,2),
  FOREIGN KEY (id) REFERENCES producto(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE producto_digital (
  id            INT PRIMARY KEY,
  url_descarga  VARCHAR(255),
  licencia      VARCHAR(120),
  FOREIGN KEY (id) REFERENCES producto(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4) VENTAS Y DETALLES ---------------------------------------
CREATE TABLE venta (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  fecha         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cliente_id    INT NOT NULL,
  total         DECIMAL(12,2) DEFAULT 0,
  estado        ENUM('BORRADOR','EMITIDA','ANULADA') DEFAULT 'BORRADOR',
  FOREIGN KEY (cliente_id) REFERENCES cliente(id)
) ENGINE=InnoDB;

CREATE TABLE detalle_venta (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  id_venta      INT NOT NULL,
  linea         INT NOT NULL,
  id_producto   INT NOT NULL,
  cantidad      INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal      DECIMAL(12,2) AS (cantidad * precio_unitario) STORED,
  UNIQUE KEY uk_linea (id_venta,linea),
  FOREIGN KEY (id_venta)   REFERENCES venta(id)    ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES producto(id)
) ENGINE=InnoDB;

-- 5) FACTURAS -------------------------------------------------
CREATE TABLE factura (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  id_venta      INT NOT NULL,
  numero        VARCHAR(50) UNIQUE NOT NULL,
  clave_acceso  VARCHAR(64) UNIQUE NOT NULL,
  fecha_emision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado        ENUM('PENDIENTE','ENVIADA','AUTORIZADA') DEFAULT 'PENDIENTE',
  FOREIGN KEY (id_venta) REFERENCES venta(id)
) ENGINE=InnoDB;

-- 6) USUARIOS Y ROLES ----------------------------------------
CREATE TABLE usuario (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(60) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  estado        ENUM('ACTIVO','INACTIVO') DEFAULT 'ACTIVO'
) ENGINE=InnoDB;

CREATE TABLE rol (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) UNIQUE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE permiso (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(80) UNIQUE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE rol_permiso (
  id_rol     INT,
  id_permiso INT,
  PRIMARY KEY (id_rol,id_permiso),
  FOREIGN KEY (id_rol)     REFERENCES rol(id)     ON DELETE CASCADE,
  FOREIGN KEY (id_permiso) REFERENCES permiso(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 1) Categorías
INSERT INTO categoria (nombre, descripcion) VALUES
('Electrónica', 'Dispositivos electrónicos y gadgets'),
('Libros', 'Libros físicos y digitales'),
('Ropa', 'Prendas de vestir para todas las edades');

-- 2) Clientes - Persona Natural
INSERT INTO cliente (email, direccion, telefono, tipo) VALUES
('juan.perez@example.com', 'Av. Siempre Viva 123', '0991234567', 'NATURAL'),
('maria.gomez@example.com', 'Calle Falsa 456', '0987654321', 'NATURAL');

INSERT INTO persona_natural (id, nombres, apellidos, cedula) VALUES
(1, 'Juan', 'Pérez', '0102030405'),
(2, 'María', 'Gómez', '0607080910');

-- 3) Clientes - Persona Jurídica
INSERT INTO cliente (email, direccion, telefono, tipo) VALUES
('ventas@techcorp.com', 'Parque Empresarial Lote 5', '022345678', 'JURIDICA');

INSERT INTO persona_juridica (id, razon_social, ruc, representante_legal) VALUES
(3, 'TechCorp S.A.', '1790012345001', 'Carlos López');

-- 4) Productos - Físicos
INSERT INTO producto (nombre, descripcion, precio_unitario, stock, categoria_id, tipo) VALUES
('Laptop HP 15"', 'Laptop HP con procesador Ryzen 7', 899.99, 10, 1, 'FISICO'),
('Camisa Blanca', 'Camisa formal de algodón', 25.50, 50, 3, 'FISICO');

INSERT INTO producto_fisico (id, peso, alto, ancho, profundidad) VALUES
(1, 2.5, 2.0, 35.0, 25.0),
(2, 0.3, 1.0, 40.0, 1.0);

-- 5) Productos - Digitales
INSERT INTO producto (nombre, descripcion, precio_unitario, stock, categoria_id, tipo) VALUES
('Ebook: Introducción a PHP', 'Libro digital para aprender PHP', 9.99, 999, 2, 'DIGITAL');

INSERT INTO producto_digital (id, url_descarga, licencia) VALUES
(3, 'https://descargas.example.com/php-intro', 'Licencia individual');

-- 6) Venta y detalles
INSERT INTO venta (cliente_id, total, estado) VALUES
(1, 925.49, 'EMITIDA');

INSERT INTO detalle_venta (id_venta, linea, id_producto, cantidad, precio_unitario) VALUES
(1, 1, 1, 1, 899.99),
(1, 2, 2, 1, 25.50);

-- 7) Factura
INSERT INTO factura (id_venta, numero, clave_acceso, estado) VALUES
(1, 'F001-00000001', 'ABC123XYZ456', 'AUTORIZADA');

-- 8) Usuarios, roles y permisos
INSERT INTO usuario (username, password_hash) VALUES
('admin', SHA2('admin123', 256)),
('vendedor', SHA2('venta123', 256));

INSERT INTO rol (nombre) VALUES
('Administrador'),
('Vendedor');

INSERT INTO permiso (codigo) VALUES
('GESTION_PRODUCTOS'),
('GESTION_VENTAS'),
('VER_REPORTES');

-- Asignar permisos a roles
INSERT INTO rol_permiso (id_rol, id_permiso) VALUES
(1, 1),
(1, 2),
(1, 3),
(2, 2);
