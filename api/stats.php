<?php
// ============================================================
// api/stats.php
// GET /api/stats  →  métricas del dashboard (admin)
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

requireAdmin();

$db = Database::get();

// ── Conteos generales ──────────────────────────────────────
$generales = $db->query(
    'SELECT
       (SELECT COUNT(*)  FROM disenos   WHERE activo = 1) AS disenos_activos,
       (SELECT COUNT(*)  FROM disenos)                     AS disenos_total,
       (SELECT COALESCE(SUM(descargas),0) FROM disenos)   AS descargas_total,
       (SELECT COUNT(*)  FROM donaciones WHERE estado = "completado") AS donantes,
       (SELECT COALESCE(SUM(monto),0) FROM donaciones WHERE estado = "completado") AS ingresos_usd'
)->fetch();

// ── Descargas de hoy vs ayer ───────────────────────────────
$hoy  = $db->query(
    'SELECT COUNT(*) FROM descargas WHERE DATE(creado_en) = CURDATE()'
)->fetchColumn();
$ayer = $db->query(
    'SELECT COUNT(*) FROM descargas WHERE DATE(creado_en) = CURDATE() - INTERVAL 1 DAY'
)->fetchColumn();

// ── Descargas últimos 7 días (para gráfico de línea) ──────
$serie7 = $db->query(
    'SELECT DATE(creado_en) AS fecha, COUNT(*) AS total
     FROM descargas
     WHERE creado_en >= CURDATE() - INTERVAL 6 DAY
     GROUP BY DATE(creado_en)
     ORDER BY fecha ASC'
)->fetchAll();

// ── Top 5 diseños más descargados ─────────────────────────
$topDisenos = $db->query(
    'SELECT d.id, d.nombre, d.descargas,
            c.nombre AS categoria, c.icono
     FROM disenos d
     JOIN categorias c ON c.id = d.categoria_id
     WHERE d.activo = 1
     ORDER BY d.descargas DESC
     LIMIT 5'
)->fetchAll();

// ── Últimas 10 descargas ───────────────────────────────────
$ultimasDescargas = $db->query(
    'SELECT des.creado_en, des.ip_cliente,
            d.nombre AS diseno,
            c.icono  AS cat_icono,
            (des.donacion_id IS NOT NULL) AS dono
     FROM descargas des
     JOIN disenos d    ON d.id = des.diseno_id
     JOIN categorias c ON c.id = d.categoria_id
     ORDER BY des.creado_en DESC
     LIMIT 10'
)->fetchAll();

// ── Descargas por categoría ────────────────────────────────
$porCategoria = $db->query(
    'SELECT c.nombre, c.icono, COALESCE(SUM(d.descargas), 0) AS total
     FROM categorias c
     LEFT JOIN disenos d ON d.categoria_id = c.id AND d.activo = 1
     WHERE c.activa = 1
     GROUP BY c.id
     ORDER BY total DESC'
)->fetchAll();

// ── Donaciones recientes ───────────────────────────────────
$donRecientes = $db->query(
    'SELECT don.paypal_email, don.monto, don.creado_en,
            d.nombre AS diseno
     FROM donaciones don
     LEFT JOIN disenos d ON d.id = don.diseno_id
     WHERE don.estado = "completado"
     ORDER BY don.creado_en DESC
     LIMIT 5'
)->fetchAll();

responder([
    'generales'        => $generales,
    'descargas_hoy'    => (int)$hoy,
    'descargas_ayer'   => (int)$ayer,
    'serie_7dias'      => $serie7,
    'top_disenos'      => $topDisenos,
    'ultimas_descargas'=> $ultimasDescargas,
    'por_categoria'    => $porCategoria,
    'donaciones'       => $donRecientes,
]);
