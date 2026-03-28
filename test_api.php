<?php
// ============================================================
// test_api.php  —  Pon este archivo en la raíz de tu proyecto
// Abre en el navegador: http://localhost/happyCards/test_api.php
// Muestra exactamente qué está fallando
// ============================================================

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Diagnóstico API · TarjetasStudio</title>
<style>
  body { font-family: monospace; background: #0e0e0e; color: #eee; padding: 30px; }
  h2   { color: #f0c060; margin: 24px 0 8px; }
  .ok  { color: #69f0ae; }
  .err { color: #ff5252; }
  .warn{ color: #ffd740; }
  pre  { background: #1a1a1a; padding: 12px; border-radius: 6px;
         border-left: 3px solid #444; overflow-x: auto; }
  .box { background: #1a1a1a; border-radius: 8px; padding: 16px;
         margin-bottom: 12px; border: 1px solid #333; }
</style>
</head>
<body>
<h1 style="color:#c9a84c">🔍 Diagnóstico TarjetasStudio</h1>

<?php

// ── 1. RUTAS ────────────────────────────────────────────────
echo '<h2>1. Rutas del servidor</h2><div class="box">';
$root     = __DIR__;
$config   = $root . '/config/config.php';
$helpers  = $root . '/includes/helpers.php';
$database = $root . '/includes/Database.php';
$apiFile  = $root . '/api/disenos.php';

foreach ([
    'Raíz del proyecto'  => $root,
    'config/config.php'  => $config,
    'includes/helpers.php' => $helpers,
    'includes/Database.php' => $database,
    'api/disenos.php'    => $apiFile,
] as $label => $path) {
    $existe = file_exists($path);
    echo "<span class='" . ($existe ? 'ok' : 'err') . "'>"
       . ($existe ? '✔' : '✘') . " $label</span><br>";
    if (!$existe) echo "<span class='err'>  → No encontrado en: $path</span><br>";
}
echo '</div>';

// ── 2. CARGAR CONFIG ────────────────────────────────────────
echo '<h2>2. Configuración (config.php)</h2><div class="box">';
if (file_exists($config)) {
    require_once $config;
    echo "<span class='ok'>✔ config.php cargado</span><br>";
    echo "DB_HOST: <b>" . DB_HOST . "</b><br>";
    echo "DB_NAME: <b>" . DB_NAME . "</b><br>";
    echo "DB_USER: <b>" . DB_USER . "</b><br>";
    echo "DB_PASS: <b>" . (DB_PASS ? '(tiene contraseña)' : '(vacía)') . "</b><br>";
} else {
    echo "<span class='err'>✘ config.php no encontrado</span><br>";
    echo "<span class='warn'>→ Crea el archivo en: $config</span><br>";
}
echo '</div>';

// ── 3. CONEXIÓN MYSQL ───────────────────────────────────────
echo '<h2>3. Conexión MySQL</h2><div class="box">';
if (file_exists($config)) {
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        echo "<span class='ok'>✔ Conexión exitosa a MySQL</span><br>";

        // Verificar tablas
        $tablas = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        echo "Tablas encontradas: <b>" . implode(', ', $tablas) . "</b><br>";

        // Contar registros
        foreach (['categorias','disenos','donaciones','descargas','admins'] as $t) {
            if (in_array($t, $tablas)) {
                $n = $pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
                echo "<span class='ok'>  ✔ $t: $n registros</span><br>";
            } else {
                echo "<span class='err'>  ✘ Tabla '$t' no existe</span><br>";
            }
        }

        // Mostrar diseños
        if (in_array('disenos', $tablas)) {
            echo '<br><b>Diseños en la BD:</b><br>';
            $rows = $pdo->query(
                'SELECT d.id, d.nombre, d.activo, c.slug AS cat
                 FROM disenos d LEFT JOIN categorias c ON c.id = d.categoria_id'
            )->fetchAll(PDO::FETCH_ASSOC);
            foreach ($rows as $r) {
                echo "  ID {$r['id']}: <b>{$r['nombre']}</b> | cat: {$r['cat']} | activo: {$r['activo']}<br>";
            }
        }

    } catch (PDOException $e) {
        echo "<span class='err'>✘ Error de conexión: " . $e->getMessage() . "</span><br>";
        echo "<span class='warn'>→ Verifica DB_HOST, DB_NAME, DB_USER, DB_PASS en config.php</span><br>";
    }
} else {
    echo "<span class='warn'>⚠ Saltado (config.php no encontrado)</span><br>";
}
echo '</div>';

// ── 4. PROBAR LA FUNCIÓN responder() ───────────────────────
echo '<h2>4. Función responder() de helpers.php</h2><div class="box">';
if (file_exists($helpers) && file_exists($config)) {
    // Solo cargamos helpers para verificar que no hay errores de sintaxis
    $contenido = file_get_contents($helpers);
    $tieneResponder = strpos($contenido, 'function responder') !== false;
    echo $tieneResponder
        ? "<span class='ok'>✔ función responder() encontrada en helpers.php</span><br>"
        : "<span class='err'>✘ función responder() NO encontrada en helpers.php</span><br>";

    $tieneRequire = strpos($contenido, 'Database.php') !== false;
    echo $tieneRequire
        ? "<span class='ok'>✔ helpers.php incluye Database.php</span><br>"
        : "<span class='warn'>⚠ helpers.php no referencia Database.php</span><br>";
} else {
    echo "<span class='warn'>⚠ Saltado</span><br>";
}
echo '</div>';

// ── 5. SIMULAR LLAMADA A /api/disenos ──────────────────────
echo '<h2>5. Simulación directa de /api/disenos</h2><div class="box">';
if (file_exists($config) && file_exists($database) && file_exists($helpers)) {
    try {
        require_once $database;
        // No cargamos helpers completo para evitar headers, hacemos la query directa
        $db = Database::get();
        $sql = 'SELECT d.id, d.nombre, d.ruta_imagen, d.campos_editables,
                       d.tags, d.descargas, d.destacado, d.activo,
                       c.slug AS categoria_slug, c.nombre AS categoria_nombre, c.icono
                FROM disenos d
                JOIN categorias c ON c.id = d.categoria_id
                WHERE d.activo = 1
                ORDER BY d.descargas DESC LIMIT 20';
        $rows = $db->query($sql)->fetchAll();
        foreach ($rows as &$r) {
            $r['campos_editables'] = json_decode($r['campos_editables'], true);
        }
        echo "<span class='ok'>✔ Query ejecutada — " . count($rows) . " diseños encontrados</span><br><br>";
        echo "<b>JSON que devolvería la API:</b><br>";
        echo '<pre>' . json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . '</pre>';
    } catch (Exception $e) {
        echo "<span class='err'>✘ Error: " . $e->getMessage() . "</span><br>";
    }
} else {
    echo "<span class='warn'>⚠ Saltado (faltan archivos)</span><br>";
}
echo '</div>';

// ── 6. VERIFICAR .htaccess ──────────────────────────────────
echo '<h2>6. Archivo .htaccess</h2><div class="box">';
$htaccess = $root . '/.htaccess';
if (file_exists($htaccess)) {
    $contenido = file_get_contents($htaccess);
    echo "<span class='ok'>✔ .htaccess existe</span><br>";
    $tieneRewrite = strpos($contenido, 'RewriteEngine') !== false;
    $tieneDisenos = strpos($contenido, 'disenos') !== false;
    echo $tieneRewrite
        ? "<span class='ok'>  ✔ RewriteEngine encontrado</span><br>"
        : "<span class='err'>  ✘ RewriteEngine NO encontrado — el mod_rewrite puede no estar activo</span><br>";
    echo $tieneDisenos
        ? "<span class='ok'>  ✔ Regla para /api/disenos encontrada</span><br>"
        : "<span class='err'>  ✘ Regla para /api/disenos NO encontrada</span><br>";

    // Verificar si mod_rewrite está activo
    if (function_exists('apache_get_modules')) {
        $modulos = apache_get_modules();
        $rewrite = in_array('mod_rewrite', $modulos);
        echo $rewrite
            ? "<span class='ok'>  ✔ mod_rewrite está activo</span><br>"
            : "<span class='err'>  ✘ mod_rewrite NO está activo — actívalo en Apache</span><br>";
    } else {
        echo "<span class='warn'>  ⚠ No se puede verificar mod_rewrite desde PHP</span><br>";
    }
} else {
    echo "<span class='err'>✘ .htaccess NO existe en: $htaccess</span><br>";
    echo "<span class='warn'>→ Sin .htaccess las rutas /api/disenos no funcionan</span><br>";
}
echo '</div>';

// ── 7. URL DEL PROYECTO ─────────────────────────────────────
echo '<h2>7. URL detectada</h2><div class="box">';
$protocolo = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host      = $_SERVER['HTTP_HOST'];
$carpeta   = dirname($_SERVER['PHP_SELF']);
$baseUrl   = $protocolo . '://' . $host . $carpeta;
echo "URL base detectada: <b>$baseUrl</b><br><br>";
echo "Así deberías llamar la API desde el frontend:<br>";
echo "<pre>fetch('$baseUrl/api/disenos')\nfetch('$baseUrl/api/disenos?categoria=cumple')</pre>";
echo '<br><b>O con ruta relativa (si el index.html está en la misma carpeta):</b><br>';
echo "<pre>fetch('./api/disenos')\nfetch('./api/disenos?categoria=cumple')</pre>";
echo '</div>';

// ── 8. RESUMEN ──────────────────────────────────────────────
echo '<h2>8. Qué hacer según los errores</h2><div class="box">';
echo '<b>Error: "Unexpected token &lt;, &lt;!DOCTYPE is not valid JSON"</b><br>';
echo 'Significa que la URL /api/disenos devuelve HTML (una página de error) en vez de JSON.<br>';
echo 'Causas más comunes:<br>';
echo '&nbsp;&nbsp;• El .htaccess no está funcionando (mod_rewrite desactivado)<br>';
echo '&nbsp;&nbsp;• La ruta en el fetch() del frontend no es correcta<br>';
echo '&nbsp;&nbsp;• PHP tiene un error y muestra la página de error en HTML<br><br>';
echo '<b>Solución rápida — usa ruta directa al archivo PHP en el fetch:</b><br>';
echo "<pre>// En index.html, cambiar:\nfetch('/api/disenos')\n\n// Por ruta directa:\nfetch('./api/disenos.php')\n// O con subcarpeta:\nfetch('./api/disenos.php?categoria=cumple')</pre>";
echo '</div>';
?>

<p style="color:#666; margin-top:30px; font-size:12px">
  ⚠️ Elimina este archivo (test_api.php) después de solucionar el problema.
</p>
</body>
</html>
