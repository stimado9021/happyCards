<?php
// ============================================================
// includes/Database.php
// Conexión PDO · Patrón Singleton
// ============================================================

require_once dirname(__DIR__) . '/config/config.php';

class Database
{
    private static ?PDO $instance = null;

    // Devuelve (o crea) la conexión PDO
    public static function get(): PDO
    {
        if (self::$instance === null) {
            $dsn = sprintf(
                'mysql:host=%s;dbname=%s;charset=%s',
                DB_HOST, DB_NAME, DB_CHARSET
            );
            try {
                self::$instance = new PDO($dsn, DB_USER, DB_PASS, [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ]);
            } catch (PDOException $e) {
                // Nunca exponemos credenciales en el mensaje de error
                http_response_code(500);
                die(json_encode(['error' => 'Error de conexión a la base de datos']));
            }
        }
        return self::$instance;
    }

    // Evita clonación e instanciación directa
    private function __construct() {}
    private function __clone() {}
}
