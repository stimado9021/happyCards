<?php
// ============================================================
// includes/helpers.php
// Funciones de utilidad compartidas por todos los endpoints
// ============================================================

require_once __DIR__ . '/Database.php';

// ── Respuestas JSON ────────────────────────────────────────

function responder(mixed $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: ' . CORS_ORIGIN);
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');

    // Pre-flight OPTIONS
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function error(string $mensaje, int $code = 400): never
{
    responder(['error' => $mensaje], $code);
}

function ok(string $mensaje, array $extra = []): never
{
    responder(array_merge(['mensaje' => $mensaje], $extra));
}

// ── Body JSON de la petición ───────────────────────────────

function bodyJson(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function campo(array $data, string $key, mixed $default = null): mixed
{
    return $data[$key] ?? $default;
}

// ── Autenticación de sesión (admin) ───────────────────────

function iniciarSesion(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => SESSION_LIFETIME,
            'path'     => '/',
            'secure'   => !DEBUG,
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}

function requireAdmin(): void
{
    iniciarSesion();
    if (empty($_SESSION['admin_id'])) {
        error('No autorizado', 401);
    }
}

function adminLogueado(): bool
{
    iniciarSesion();
    return !empty($_SESSION['admin_id']);
}

// ── Subida de imágenes ─────────────────────────────────────

/**
 * Guarda el archivo $_FILES[$campo] en UPLOADS_PATH.
 * Devuelve la ruta relativa guardada o lanza una excepción.
 */
function subirImagen(string $campo = 'imagen'): string
{
    if (empty($_FILES[$campo])) {
        throw new RuntimeException('No se recibió ninguna imagen');
    }

    $file = $_FILES[$campo];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException('Error al subir el archivo: código ' . $file['error']);
    }

    if ($file['size'] > IMG_MAX_BYTES) {
        throw new RuntimeException('La imagen supera el límite de ' . IMG_MAX_MB . ' MB');
    }

    // Verificar tipo MIME real (no solo la extensión)
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime  = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mime, IMG_ALLOWED, true)) {
        throw new RuntimeException('Tipo de imagen no permitido. Usa JPG, PNG o WEBP');
    }

    // Nombre único y seguro
    $ext      = match($mime) {
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    };
    $nombre   = uniqid('card_', true) . '.' . $ext;
    $destino  = UPLOADS_PATH . $nombre;

    if (!is_dir(UPLOADS_PATH)) {
        mkdir(UPLOADS_PATH, 0755, true);
    }

    if (!move_uploaded_file($file['tmp_name'], $destino)) {
        throw new RuntimeException('No se pudo guardar la imagen en el servidor');
    }

    return UPLOADS_URL . $nombre;   // Ruta relativa pública
}

/**
 * Borra la imagen del disco dado su path relativo.
 */
function borrarImagen(string $rutaRelativa): void
{
    $path = ROOT_PATH . '/' . ltrim($rutaRelativa, '/');
    if (file_exists($path)) {
        unlink($path);
    }
}

// ── Validación ─────────────────────────────────────────────

function validarCamposEditables(mixed $campos): array
{
    if (!is_array($campos)) {
        throw new RuntimeException('campos_editables debe ser un array JSON');
    }
    foreach ($campos as $i => $c) {
        if (empty($c['id']) || empty($c['label']) || !isset($c['x'], $c['y'])) {
            throw new RuntimeException("Campo #$i inválido: faltan id, label, x o y");
        }
    }
    return $campos;
}
