-- ============================================================
-- TarjetasStudio · Esquema MySQL
-- Ejecuta este script una sola vez para crear la base de datos
-- ============================================================

CREATE DATABASE IF NOT EXISTS tarjetas_studio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tarjetas_studio;

-- ─────────────────────────────────────────
-- CATEGORÍAS
-- ─────────────────────────────────────────
CREATE TABLE categorias (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug      VARCHAR(60)  NOT NULL UNIQUE,   -- 'cumple', 'boda', etc.
  nombre    VARCHAR(100) NOT NULL,
  icono     VARCHAR(10)  NOT NULL DEFAULT '🎉',
  activa    TINYINT(1)   NOT NULL DEFAULT 1,
  orden     SMALLINT     NOT NULL DEFAULT 0,
  creado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO categorias (slug, nombre, icono, orden) VALUES
  ('cumple',      'Cumpleaños',   '🎂', 1),
  ('boda',        'Bodas',        '💍', 2),
  ('quince',      'Quinceañera',  '✨', 3),
  ('bautizo',     'Bautizo',      '🕊',  4),
  ('graduacion',  'Graduación',   '🎓', 5);

-- ─────────────────────────────────────────
-- DISEÑOS DE TARJETAS
-- ─────────────────────────────────────────
CREATE TABLE disenos (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id   INT UNSIGNED NOT NULL,
  nombre         VARCHAR(150) NOT NULL,
  descripcion    TEXT,
  ruta_imagen    VARCHAR(300) NOT NULL,          -- ruta relativa: uploads/tarjetas/file.jpg
  ancho_px       SMALLINT     NOT NULL DEFAULT 420,
  alto_px        SMALLINT     NOT NULL DEFAULT 560,
  -- campos_editables: JSON array con la definición de cada texto
  -- Ejemplo: [{"id":"nombre","label":"Nombre","x":210,"y":200,"texto":"Rafael",
  --            "fuente":"Playfair Display","tamaño":48,"color":"#ffffff","negrita":true}]
  campos_editables JSON        NOT NULL,
  tags           VARCHAR(300),                   -- "elegante,dorado,floral"
  descargas      INT UNSIGNED NOT NULL DEFAULT 0,
  activo         TINYINT(1)   NOT NULL DEFAULT 1,
  destacado      TINYINT(1)   NOT NULL DEFAULT 0,
  orden          SMALLINT     NOT NULL DEFAULT 0,
  creado_en      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- DONACIONES
-- ─────────────────────────────────────────
CREATE TABLE donaciones (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  diseno_id       INT UNSIGNED,                 -- qué tarjeta descargó
  paypal_order_id VARCHAR(100),                 -- ID de la orden PayPal
  paypal_email    VARCHAR(200),
  monto           DECIMAL(8,2) NOT NULL,
  moneda          CHAR(3)      NOT NULL DEFAULT 'USD',
  estado          ENUM('pendiente','completado','cancelado','reembolsado')
                               NOT NULL DEFAULT 'pendiente',
  ip_cliente      VARCHAR(45),
  creado_en       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (diseno_id) REFERENCES disenos(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- DESCARGAS (log anónimo para estadísticas)
-- ─────────────────────────────────────────
CREATE TABLE descargas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  diseno_id   INT UNSIGNED NOT NULL,
  donacion_id INT UNSIGNED,                     -- NULL si descargó gratis
  ip_cliente  VARCHAR(45),
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (diseno_id)   REFERENCES disenos(id)   ON DELETE CASCADE,
  FOREIGN KEY (donacion_id) REFERENCES donaciones(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ─────────────────────────────────────────
-- ADMINISTRADORES
-- ─────────────────────────────────────────
CREATE TABLE admins (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario      VARCHAR(60)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,          -- password_hash() de PHP
  email        VARCHAR(200) NOT NULL,
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  ultimo_login DATETIME,
  creado_en    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Admin por defecto: usuario=admin / contraseña=admin123
-- ¡CAMBIA ESTO EN PRODUCCIÓN!
INSERT INTO admins (usuario, password_hash, email) VALUES (
  'admin',
  '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- admin123
  'admin@tarjetasstudio.com'
);

-- ─────────────────────────────────────────
-- ÍNDICES adicionales para rendimiento
-- ─────────────────────────────────────────
CREATE INDEX idx_disenos_cat     ON disenos   (categoria_id, activo);
CREATE INDEX idx_disenos_activo  ON disenos   (activo, destacado);
CREATE INDEX idx_descargas_fecha ON descargas (creado_en);
CREATE INDEX idx_don_estado      ON donaciones(estado, creado_en);

-- ─────────────────────────────────────────
-- DATOS DE EJEMPLO
-- ─────────────────────────────────────────
INSERT INTO disenos (categoria_id, nombre, ruta_imagen, campos_editables, tags, descargas, destacado) VALUES
(1, 'Celebración dorada', 'uploads/tarjetas/celebracion-dorada.jpg',
  '[
    {"id":"titulo","label":"Título","x":210,"y":140,"texto":"¡Feliz Cumpleaños!","fuente":"Dancing Script","tamaño":42,"color":"#f0c060","negrita":true},
    {"id":"nombre","label":"Nombre","x":210,"y":200,"texto":"Rafael","fuente":"Playfair Display","tamaño":52,"color":"#ffffff","negrita":true},
    {"id":"edad","label":"Edad","x":210,"y":260,"texto":"30 Años","fuente":"Montserrat","tamaño":28,"color":"#c9a84c","negrita":false},
    {"id":"fecha","label":"Fecha","x":210,"y":300,"texto":"15 de Marzo, 2025","fuente":"Raleway","tamaño":16,"color":"#aaa0cc","negrita":false},
    {"id":"hora","label":"Hora y lugar","x":210,"y":330,"texto":"7:00 PM · Salón Versalles","fuente":"Raleway","tamaño":14,"color":"#aaa0cc","negrita":false}
  ]',
  'dorado,elegante,cumpleanos', 87, 1),

(2, 'Oro & Marfil', 'uploads/tarjetas/oro-marfil.jpg',
  '[
    {"id":"titulo","label":"Título","x":210,"y":125,"texto":"Nos Casamos","fuente":"Great Vibes","tamaño":44,"color":"#c9a84c","negrita":false},
    {"id":"novios","label":"Nombres","x":210,"y":200,"texto":"Andrés & Carolina","fuente":"Playfair Display","tamaño":38,"color":"#f5e6c8","negrita":true},
    {"id":"fecha","label":"Fecha","x":210,"y":255,"texto":"Sábado 14 de Junio, 2025","fuente":"Raleway","tamaño":16,"color":"#d4b896","negrita":false},
    {"id":"hora","label":"Hora","x":210,"y":283,"texto":"5:30 PM · Ceremonia","fuente":"Montserrat","tamaño":14,"color":"#b8966e","negrita":false},
    {"id":"lugar","label":"Lugar","x":210,"y":310,"texto":"Hacienda El Cielo","fuente":"Raleway","tamaño":13,"color":"#a07850","negrita":false}
  ]',
  'boda,oro,elegante', 43, 1),

(3, 'Princesa real', 'uploads/tarjetas/princesa-real.jpg',
  '[
    {"id":"titulo","label":"Título","x":210,"y":130,"texto":"Mis Quince Años","fuente":"Great Vibes","tamaño":40,"color":"#ce93d8","negrita":false},
    {"id":"nombre","label":"Nombre","x":210,"y":200,"texto":"Isabella","fuente":"Playfair Display","tamaño":56,"color":"#f3e5f5","negrita":true},
    {"id":"subtitulo","label":"Subtítulo","x":210,"y":255,"texto":"Te invita a su fiesta","fuente":"Raleway","tamaño":16,"color":"#e1bee7","negrita":false},
    {"id":"fecha","label":"Fecha","x":210,"y":300,"texto":"Viernes 6 de Septiembre","fuente":"Montserrat","tamaño":15,"color":"#ce93d8","negrita":false},
    {"id":"hora","label":"Hora y lugar","x":210,"y":328,"texto":"7:00 PM · Gran Salón Real","fuente":"Raleway","tamaño":13,"color":"#ba68c8","negrita":false}
  ]',
  'quince,princesa,morado', 38, 0);
