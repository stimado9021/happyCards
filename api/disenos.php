<?php
// ============================================================
// api/disenos.php
// GET    /api/disenos          → lista pública (con filtros)
// GET    /api/disenos/{id}     → detalle de un diseño
// POST   /api/disenos          → crear diseño (admin)
// PUT    /api/disenos/{id}     → editar diseño (admin)
// DELETE /api/disenos/{id}     → eliminar diseño (admin)
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

$db     = Database::get();
$method = $_SERVER['REQUEST_METHOD'];

// Extraer ID — funciona llamando al .php directamente Y con .htaccess
// Casos posibles:
//   /api/disenos.php          → id = null  (lista)
//   /api/disenos.php?id=5     → id = 5     (detalle por query string)
//   /api/disenos/42           → id = 42    (URL limpia con .htaccess)
$id = null;

// Opción 1: ?id=N en query string
if (isset($_GET['id']) && is_numeric($_GET['id'])) {
    $id = (int)$_GET['id'];
}

// Opción 2: último segmento numérico en URL limpia
if ($id === null) {
    $uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $ultimo = basename(rtrim($uri, '/'));
    if (is_numeric($ultimo)) {
        $id = (int)$ultimo;
    }
}

// ── GET /api/disenos ───────────────────────────────────────
if ($method === 'GET' && $id === null) {

    $where  = ['d.activo = 1'];
    $params = [];

    // Filtro por categoría: ?categoria=cumple
    if (!empty($_GET['categoria'])) {
        $where[]           = 'c.slug = :cat';
        $params[':cat']    = $_GET['categoria'];
    }

    // Búsqueda por texto: ?q=dorado
    if (!empty($_GET['q'])) {
        $where[]           = '(d.nombre LIKE :q OR d.tags LIKE :q)';
        $params[':q']      = '%' . $_GET['q'] . '%';
    }

    // Destacados: ?destacado=1
    if (isset($_GET['destacado'])) {
        $where[]           = 'd.destacado = :dest';
        $params[':dest']   = (int)$_GET['destacado'];
    }

    $sql = 'SELECT d.id, d.nombre, d.ruta_imagen, d.campos_editables,
                   d.tags, d.descargas, d.destacado,
                   c.slug AS categoria_slug, c.nombre AS categoria_nombre, c.icono
            FROM disenos d
            JOIN categorias c ON c.id = d.categoria_id
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY d.destacado DESC, d.orden ASC, d.descargas DESC
            LIMIT 100';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    // Decodificar JSON de campos_editables
    foreach ($rows as &$r) {
        $r['campos_editables'] = json_decode($r['campos_editables'], true);
    }

    responder($rows);
}

// ── GET /api/disenos/{id} ──────────────────────────────────
if ($method === 'GET' && $id !== null) {

    $stmt = $db->prepare(
        'SELECT d.*, c.slug AS categoria_slug, c.nombre AS categoria_nombre, c.icono
         FROM disenos d
         JOIN categorias c ON c.id = d.categoria_id
         WHERE d.id = :id AND d.activo = 1'
    );
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch();

    if (!$row) error('Diseño no encontrado', 404);

    $row['campos_editables'] = json_decode($row['campos_editables'], true);
    responder($row);
}

// ── POST /api/disenos (crear) ──────────────────────────────
if ($method === 'POST') {
    requireAdmin();

    try {
        $rutaImg = subirImagen('imagen');
    } catch (RuntimeException $e) {
        error($e->getMessage());
    }

    // Los demás datos vienen en $_POST (multipart form)
    $nombre   = trim($_POST['nombre']   ?? '');
    $catId    = (int)($_POST['categoria_id'] ?? 0);
    $campos   = json_decode($_POST['campos_editables'] ?? '[]', true);
    $tags     = trim($_POST['tags']     ?? '');
    $desc     = trim($_POST['descripcion'] ?? '');
    $activo   = (int)($_POST['activo']  ?? 1);
    $dest     = (int)($_POST['destacado'] ?? 0);
    $orden    = (int)($_POST['orden']   ?? 0);

    if (!$nombre)  error('El nombre es obligatorio');
    if (!$catId)   error('La categoría es obligatoria');

    try {
        $campos = validarCamposEditables($campos);
    } catch (RuntimeException $e) {
        error($e->getMessage());
    }

    $stmt = $db->prepare(
        'INSERT INTO disenos
           (categoria_id, nombre, descripcion, ruta_imagen,
            campos_editables, tags, activo, destacado, orden)
         VALUES
           (:cat, :nom, :desc, :img,
            :campos, :tags, :activo, :dest, :orden)'
    );
    $stmt->execute([
        ':cat'    => $catId,
        ':nom'    => $nombre,
        ':desc'   => $desc,
        ':img'    => $rutaImg,
        ':campos' => json_encode($campos, JSON_UNESCAPED_UNICODE),
        ':tags'   => $tags,
        ':activo' => $activo,
        ':dest'   => $dest,
        ':orden'  => $orden,
    ]);

    ok('Diseño creado correctamente', ['id' => (int)$db->lastInsertId()]);
}

// ── PUT /api/disenos/{id} (editar) ────────────────────────
if ($method === 'PUT' && $id !== null) {
    requireAdmin();

    // Verificar que existe
    $stmt = $db->prepare('SELECT id, ruta_imagen FROM disenos WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $actual = $stmt->fetch();
    if (!$actual) error('Diseño no encontrado', 404);

    $data = bodyJson();

    $campos = [];
    $sets   = [];
    $params = [':id' => $id];

    if (isset($data['nombre'])) {
        $sets[] = 'nombre = :nom';
        $params[':nom'] = trim($data['nombre']);
    }
    if (isset($data['descripcion'])) {
        $sets[] = 'descripcion = :desc';
        $params[':desc'] = trim($data['descripcion']);
    }
    if (isset($data['categoria_id'])) {
        $sets[] = 'categoria_id = :cat';
        $params[':cat'] = (int)$data['categoria_id'];
    }
    if (isset($data['campos_editables'])) {
        try {
            validarCamposEditables($data['campos_editables']);
        } catch (RuntimeException $e) {
            error($e->getMessage());
        }
        $sets[] = 'campos_editables = :campos';
        $params[':campos'] = json_encode($data['campos_editables'], JSON_UNESCAPED_UNICODE);
    }
    if (isset($data['tags'])) {
        $sets[] = 'tags = :tags';
        $params[':tags'] = trim($data['tags']);
    }
    if (isset($data['activo'])) {
        $sets[] = 'activo = :activo';
        $params[':activo'] = (int)$data['activo'];
    }
    if (isset($data['destacado'])) {
        $sets[] = 'destacado = :dest';
        $params[':dest'] = (int)$data['destacado'];
    }
    if (isset($data['orden'])) {
        $sets[] = 'orden = :orden';
        $params[':orden'] = (int)$data['orden'];
    }

    if (empty($sets)) error('No hay campos para actualizar');

    $db->prepare('UPDATE disenos SET ' . implode(', ', $sets) . ' WHERE id = :id')
       ->execute($params);

    ok('Diseño actualizado');
}

// ── DELETE /api/disenos/{id} ───────────────────────────────
if ($method === 'DELETE' && $id !== null) {
    requireAdmin();

    $stmt = $db->prepare('SELECT ruta_imagen FROM disenos WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch();
    if (!$row) error('Diseño no encontrado', 404);

    // Borrar imagen del disco
    borrarImagen($row['ruta_imagen']);

    $db->prepare('DELETE FROM disenos WHERE id = :id')->execute([':id' => $id]);

    ok('Diseño eliminado');
}

error('Método no permitido', 405);
