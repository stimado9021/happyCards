<?php
// ============================================================
// api/auth.php
// POST /api/auth/login    → iniciar sesión
// POST /api/auth/logout   → cerrar sesión
// GET  /api/auth/me       → verificar sesión activa
//
// api/stats.php  (incluido aquí por simplicidad)
// GET  /api/stats         → métricas del dashboard (admin)
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

$db     = Database::get();
$method = $_SERVER['REQUEST_METHOD'];

// Extraer acción: login | logout | me
// Funciona con /api/auth.php?accion=login  Y con /api/auth/login (htaccess)
$accion = null;
if (!empty($_GET['accion'])) {
    $accion = $_GET['accion'];
} else {
    $uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $ultimo = basename(rtrim($uri, '/'));
    // Si el último segmento no es el nombre del archivo, es la acción
    if ($ultimo !== 'auth.php' && $ultimo !== 'auth') {
        $accion = $ultimo;
    }
}

// ── POST /api/auth/login ───────────────────────────────────
if ($method === 'POST' && $accion === 'login') {

    $data     = bodyJson();
    $usuario  = trim($data['usuario'] ?? '');
    $password = $data['password'] ?? '';

    if (!$usuario || !$password) error('Usuario y contraseña requeridos');

    $stmt = $db->prepare(
        'SELECT id, password_hash FROM admins WHERE usuario = :u AND activo = 1'
    );
    $stmt->execute([':u' => $usuario]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($password, $admin['password_hash'])) {
        error('Credenciales incorrectas', 401);
    }

    iniciarSesion();
    $_SESSION['admin_id']  = $admin['id'];
    $_SESSION['usuario']   = $usuario;
    $_SESSION['login_en']  = time();

    // Actualizar último login
    $db->prepare('UPDATE admins SET ultimo_login = NOW() WHERE id = :id')
       ->execute([':id' => $admin['id']]);

    ok('Sesión iniciada', [
        'usuario' => $usuario,
        'csrf'    => bin2hex(random_bytes(16)),  // token CSRF simple
    ]);
}

// ── POST /api/auth/logout ──────────────────────────────────
if ($method === 'POST' && $accion === 'logout') {
    iniciarSesion();
    session_destroy();
    ok('Sesión cerrada');
}

// ── GET /api/auth/me ───────────────────────────────────────
if ($method === 'GET' && $accion === 'me') {
    if (!adminLogueado()) error('No autenticado', 401);
    responder([
        'autenticado' => true,
        'usuario'     => $_SESSION['usuario'],
    ]);
}

error('Ruta no encontrada', 404);
