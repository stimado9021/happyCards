<?php
// ============================================================
// api/donaciones.php
//
// POST /api/donaciones/crear    → Crea orden PayPal, devuelve URL de aprobación
// POST /api/donaciones/capturar → Captura el pago tras aprobación del usuario
// GET  /api/donaciones          → Lista historial (admin)
// ============================================================

require_once dirname(__DIR__) . '/includes/helpers.php';

$db     = Database::get();
$method = $_SERVER['REQUEST_METHOD'];

// Extraer acción: crear | capturar
$accion = null;
if (!empty($_GET['accion'])) {
    $accion = $_GET['accion'];
} else {
    $uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $ultimo = basename(rtrim($uri, '/'));
    if ($ultimo !== 'donaciones.php' && $ultimo !== 'donaciones') {
        $accion = $ultimo;
    }
}

// ═══════════════════════════════════════════════════════════
// POST /api/donaciones/crear
// Body: { diseno_id: 3, monto: 2.00 }
// Devuelve: { order_id, approve_url }
// ═══════════════════════════════════════════════════════════
if ($method === 'POST' && $accion === 'crear') {

    $data     = bodyJson();
    $disenoId = (int)($data['diseno_id'] ?? 0);
    $monto    = round((float)($data['monto'] ?? PAYPAL_SUGGESTED), 2);

    if ($monto < 0.50) error('El monto mínimo es $0.50');

    // Obtener token de acceso PayPal
    $token = paypalToken();
    if (!$token) error('Error al conectar con PayPal', 502);

    // URL base según modo sandbox/live
    $base = PAYPAL_MODE === 'live'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    $callbackBase = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];

    $payload = [
        'intent' => 'CAPTURE',
        'purchase_units' => [[
            'amount' => [
                'currency_code' => PAYPAL_CURRENCY,
                'value'         => number_format($monto, 2, '.', ''),
            ],
            'description' => 'Donación voluntaria · TarjetasStudio',
        ]],
        'application_context' => [
            'return_url' => $callbackBase . '/api/donaciones/capturar?diseno_id=' . $disenoId,
            'cancel_url' => $callbackBase . '/?cancelado=1',
            'brand_name' => 'TarjetasStudio',
            'user_action' => 'PAY_NOW',
        ],
    ];

    $resp = paypalRequest('POST', "$base/v2/checkout/orders", $token, $payload);

    if (empty($resp['id'])) {
        error('PayPal no devolvió una orden válida', 502);
    }

    // Guardar donación como "pendiente" en nuestra BD
    $db->prepare(
        'INSERT INTO donaciones (diseno_id, paypal_order_id, monto, moneda, estado, ip_cliente)
         VALUES (:did, :pid, :monto, :moneda, "pendiente", :ip)'
    )->execute([
        ':did'    => $disenoId ?: null,
        ':pid'    => $resp['id'],
        ':monto'  => $monto,
        ':moneda' => PAYPAL_CURRENCY,
        ':ip'     => $_SERVER['REMOTE_ADDR'] ?? null,
    ]);

    // Extraer URL de aprobación del array de links
    $approveUrl = '';
    foreach ($resp['links'] as $link) {
        if ($link['rel'] === 'approve') {
            $approveUrl = $link['href'];
            break;
        }
    }

    responder([
        'order_id'    => $resp['id'],
        'approve_url' => $approveUrl,
    ]);
}

// ═══════════════════════════════════════════════════════════
// POST /api/donaciones/capturar
// Body: { order_id: "xxx" }
// También acepta redirect GET con ?token=order_id&diseno_id=n
// ═══════════════════════════════════════════════════════════
if ($accion === 'capturar') {

    // PayPal puede llamar esto vía GET redirect o el front vía POST
    if ($method === 'GET') {
        $orderId  = $_GET['token']     ?? '';
        $disenoId = (int)($_GET['diseno_id'] ?? 0);
    } else {
        $data     = bodyJson();
        $orderId  = $data['order_id']  ?? '';
        $disenoId = (int)($data['diseno_id'] ?? 0);
    }

    if (!$orderId) error('order_id requerido');

    $token = paypalToken();
    $base  = PAYPAL_MODE === 'live'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    $resp = paypalRequest('POST', "$base/v2/checkout/orders/$orderId/capture", $token);

    $estado  = strtolower($resp['status'] ?? '');
    $dbEstado = $estado === 'completed' ? 'completado' : 'cancelado';
    $email    = $resp['payer']['email_address'] ?? null;
    $monto    = $resp['purchase_units'][0]['payments']['captures'][0]['amount']['value'] ?? null;

    // Actualizar donación en BD
    $db->prepare(
        'UPDATE donaciones
         SET estado = :est, paypal_email = :email, monto = COALESCE(:monto, monto)
         WHERE paypal_order_id = :pid'
    )->execute([
        ':est'   => $dbEstado,
        ':email' => $email,
        ':monto' => $monto,
        ':pid'   => $orderId,
    ]);

    // Si fue GET (redirect de PayPal), redirigir al front
    if ($method === 'GET') {
        $qs = $dbEstado === 'completado'
            ? "donacion=ok&diseno_id=$disenoId"
            : "donacion=error";
        header('Location: /?' . $qs);
        exit;
    }

    if ($dbEstado !== 'completado') error('El pago no fue completado');

    // Registrar descarga vinculada a la donación
    $donId = $db->query("SELECT id FROM donaciones WHERE paypal_order_id = '$orderId'")->fetchColumn();
    registrarDescarga($disenoId, (int)$donId);

    ok('Donación procesada', ['diseno_id' => $disenoId]);
}

// ═══════════════════════════════════════════════════════════
// GET /api/donaciones (admin)
// ═══════════════════════════════════════════════════════════
if ($method === 'GET' && $accion === null) {
    requireAdmin();

    $rows = $db->query(
        'SELECT don.id, don.paypal_email, don.monto, don.moneda,
                don.estado, don.creado_en,
                d.nombre AS diseno
         FROM donaciones don
         LEFT JOIN disenos d ON d.id = don.diseno_id
         ORDER BY don.creado_en DESC
         LIMIT 200'
    )->fetchAll();

    // Resumen
    $resumen = $db->query(
        'SELECT COUNT(*) AS total_donantes,
                COALESCE(SUM(monto),0) AS total_usd,
                COALESCE(AVG(monto),0) AS promedio
         FROM donaciones WHERE estado = "completado"'
    )->fetch();

    responder(['resumen' => $resumen, 'donaciones' => $rows]);
}

error('Ruta no encontrada', 404);

// ═══════════════════════════════════════════════════════════
// HELPERS PayPal
// ═══════════════════════════════════════════════════════════

function paypalToken(): ?string
{
    $base = PAYPAL_MODE === 'live'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    $ch = curl_init("$base/v1/oauth2/token");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => 'grant_type=client_credentials',
        CURLOPT_USERPWD        => PAYPAL_CLIENT_ID . ':' . PAYPAL_SECRET,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
    ]);
    $resp = json_decode(curl_exec($ch), true);
    curl_close($ch);
    return $resp['access_token'] ?? null;
}

function paypalRequest(string $method, string $url, string $token, array $body = []): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $token,
        ],
        CURLOPT_POSTFIELDS     => $body ? json_encode($body) : null,
    ]);
    $resp = json_decode(curl_exec($ch), true);
    curl_close($ch);
    return is_array($resp) ? $resp : [];
}

function registrarDescarga(int $disenoId, int $donId = 0): void
{
    if (!$disenoId) return;
    $db = Database::get();
    $db->prepare(
        'INSERT INTO descargas (diseno_id, donacion_id, ip_cliente)
         VALUES (:did, :don, :ip)'
    )->execute([
        ':did' => $disenoId,
        ':don' => $donId ?: null,
        ':ip'  => $_SERVER['REMOTE_ADDR'] ?? null,
    ]);
    $db->prepare('UPDATE disenos SET descargas = descargas + 1 WHERE id = :id')
       ->execute([':id' => $disenoId]);
}
