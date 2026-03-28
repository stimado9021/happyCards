<?php
// ============================================================
// api/categorias.php
// GET    /api/categorias       → lista pública
// POST   /api/categorias       → crear (admin)
// PUT    /api/categorias/{id}  → editar (admin)
// DELETE /api/categorias/{id}  → eliminar (admin)
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

$db     = Database::get();
$method = $_SERVER['REQUEST_METHOD'];

$id = null;
if (isset($_GET['id']) && is_numeric($_GET['id'])) {
    $id = (int)$_GET['id'];
} else {
    $uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $ultimo = basename(rtrim($uri, '/'));
    if (is_numeric($ultimo)) $id = (int)$ultimo;
}

// ── GET ────────────────────────────────────────────────────
if ($method === 'GET') {

    $soloActivas = !adminLogueado();  // El público solo ve activas

    $sql = 'SELECT c.id, c.slug, c.nombre, c.icono, c.activa, c.orden,
                   COUNT(d.id) AS total_disenos
            FROM categorias c
            LEFT JOIN disenos d ON d.categoria_id = c.id AND d.activo = 1
            ' . ($soloActivas ? 'WHERE c.activa = 1' : '') . '
            GROUP BY c.id
            ORDER BY c.orden ASC';

    $rows = $db->query($sql)->fetchAll();
    responder($rows);
}

// ── POST (crear) ───────────────────────────────────────────
if ($method === 'POST') {
    requireAdmin();
    $data = bodyJson();

    $slug   = trim($data['slug']   ?? '');
    $nombre = trim($data['nombre'] ?? '');
    $icono  = trim($data['icono']  ?? '🎉');
    $orden  = (int)($data['orden'] ?? 0);

    if (!$slug || !$nombre) error('slug y nombre son obligatorios');

    // Slug solo letras, números y guiones
    if (!preg_match('/^[a-z0-9\-]+$/', $slug)) {
        error('El slug solo puede tener letras minúsculas, números y guiones');
    }

    try {
        $db->prepare('INSERT INTO categorias (slug, nombre, icono, orden) VALUES (:s,:n,:i,:o)')
           ->execute([':s'=>$slug, ':n'=>$nombre, ':i'=>$icono, ':o'=>$orden]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') error('Ya existe una categoría con ese slug');
        throw $e;
    }

    ok('Categoría creada', ['id' => (int)$db->lastInsertId()]);
}

// ── PUT (editar) ───────────────────────────────────────────
if ($method === 'PUT' && $id !== null) {
    requireAdmin();
    $data = bodyJson();
    $sets = []; $params = [':id' => $id];

    if (isset($data['nombre']))  { $sets[] = 'nombre = :n'; $params[':n'] = trim($data['nombre']); }
    if (isset($data['icono']))   { $sets[] = 'icono = :i';  $params[':i'] = trim($data['icono']); }
    if (isset($data['orden']))   { $sets[] = 'orden = :o';  $params[':o'] = (int)$data['orden']; }
    if (isset($data['activa']))  { $sets[] = 'activa = :a'; $params[':a'] = (int)$data['activa']; }

    if (empty($sets)) error('Sin campos que actualizar');

    $db->prepare('UPDATE categorias SET ' . implode(', ', $sets) . ' WHERE id = :id')
       ->execute($params);

    ok('Categoría actualizada');
}

// ── DELETE ─────────────────────────────────────────────────
if ($method === 'DELETE' && $id !== null) {
    requireAdmin();

    // Verificar que no tenga diseños activos
    $stmt = $db->prepare('SELECT COUNT(*) FROM disenos WHERE categoria_id = :id AND activo = 1');
    $stmt->execute([':id' => $id]);
    if ($stmt->fetchColumn() > 0) {
        error('No puedes eliminar una categoría con diseños activos. Desactívalos primero.');
    }

    $db->prepare('DELETE FROM categorias WHERE id = :id')->execute([':id' => $id]);
    ok('Categoría eliminada');
}

error('Método no permitido', 405);
