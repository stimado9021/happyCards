<?php
// ============================================================
// config/config.php
// Configuración central del sistema
// ============================================================

// ── Base de datos ──────────────────────────────────────────
define('DB_HOST',   'localhost');
define('DB_NAME',   'tarjetas_studio');
define('DB_USER',   'root');          // Cambia por tu usuario MySQL
define('DB_PASS',   '');              // Cambia por tu contraseña MySQL
define('DB_CHARSET','utf8mb4');

// ── Rutas del servidor ─────────────────────────────────────
define('ROOT_PATH',    dirname(__DIR__));
define('UPLOADS_PATH', ROOT_PATH . '/uploads/tarjetas/');
define('UPLOADS_URL',  '/uploads/tarjetas/');

// ── Configuración de imágenes ──────────────────────────────
define('IMG_MAX_MB',   5);
define('IMG_MAX_BYTES', IMG_MAX_MB * 1024 * 1024);
define('IMG_ALLOWED',  ['image/jpeg', 'image/png', 'image/webp']);
define('IMG_WIDTH',    840);   // px recomendado para tarjeta
define('IMG_HEIGHT',   1120);  // px recomendado para tarjeta

// ── PayPal ─────────────────────────────────────────────────
define('PAYPAL_MODE',       'sandbox');   // 'sandbox' o 'live'
define('PAYPAL_CLIENT_ID',  'TU_CLIENT_ID_AQUI');
define('PAYPAL_SECRET',     'TU_SECRET_AQUI');
define('PAYPAL_CURRENCY',   'USD');
define('PAYPAL_SUGGESTED',  2.00);        // Monto sugerido en USD

// ── Seguridad ──────────────────────────────────────────────
define('SESSION_LIFETIME', 3600 * 8);    // 8 horas
define('CORS_ORIGIN',      '*');          // En producción pon tu dominio

// ── Modo debug (desactiva en producción) ───────────────────
define('DEBUG', true);

// ── Zona horaria ───────────────────────────────────────────
date_default_timezone_set('America/Bogota');

// ── Manejo de errores ──────────────────────────────────────
if (DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
}
