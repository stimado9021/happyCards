<?php
// ============================================================
// api/descargas.php
// POST /api/descargas   → registrar una descarga (público)
// Body: { diseno_id: 3, donacion_id: null }
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error('Método no permitido', 405);

$db   = Database::get();
$data = bodyJson();

$disenoId  = (int)($data['diseno_id']  ?? 0);
$donacionId = (int)($data['donacion_id'] ?? 0);

if (!$disenoId) error('diseno_id requerido');

// Verificar que el diseño existe y está activo
$stmt = $db->prepare('SELECT id FROM disenos WHERE id = :id AND activo = 1');
$stmt->execute([':id' => $disenoId]);
if (!$stmt->fetch()) error('Diseño no encontrado', 404);

// Registrar descarga
$db->prepare(
    'INSERT INTO descargas (diseno_id, donacion_id, ip_cliente)
     VALUES (:did, :don, :ip)'
)->execute([
    ':did' => $disenoId,
    ':don' => $donacionId ?: null,
    ':ip'  => $_SERVER['REMOTE_ADDR'] ?? null,
]);

// Incrementar contador en el diseño
$db->prepare('UPDATE disenos SET descargas = descargas + 1 WHERE id = :id')
   ->execute([':id' => $disenoId]);

ok('Descarga registrada');
