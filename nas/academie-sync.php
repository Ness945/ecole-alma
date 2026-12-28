<?php
// L'Académie des Aventuriers : service de reprise pour un NAS (Synology ou autre) avec PHP 7.4 ou plus récent.
// Un seul fichier à copier dans le dossier « web ». Il ne reçoit que des sauvegardes déjà chiffrées par l'application.
declare(strict_types=1);
const MAX_BYTES = 400000;
const MAX_FAMILIES = 20;
const KEEP_DAYS = 14;
$origin = getenv('ACADEMIE_ORIGIN') ?: 'https://ness945.github.io';
$dir = getenv('ACADEMIE_DATA') ?: __DIR__ . '/academie-donnees';

header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
// Demandé par certaines versions de Chrome quand un site public parle à un appareil de la maison.
header('Access-Control-Allow-Private-Network: true');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// Toujours un statut 200 : certains serveurs remplacent les pages d'erreur et l'application ne pourrait pas les lire.
function send(array $answer): void {
    header('Content-Type: application/json');
    echo json_encode($answer);
    exit;
}
// Les fichiers commencent par cette ligne : ouverts dans un navigateur, ils n'affichent rien.
const GUARD = "<?php exit; ?>\n";
function readSave(string $file): ?array {
    if (!is_file($file)) return null;
    $text = file_get_contents($file);
    $value = $text === false ? null : json_decode(substr($text, strlen(GUARD)), true);
    if (!is_array($value) || !is_int($value['rev'] ?? null) || !is_string($value['data'] ?? null)) send(['error' => 'storage']);
    return $value;
}
function writeSave(string $file, string $text): bool {
    // Écriture complète puis remplacement : une coupure ne laisse jamais une sauvegarde à moitié écrite.
    $temp = $file . '.tmp.php';
    return file_put_contents($temp, $text) === strlen($text) && rename($temp, $file);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
$writable = (is_dir($dir) || @mkdir($dir, 0770, true)) && is_writable($dir);
$id = $_GET['id'] ?? null;

if ($id === null) {
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>L’Académie</title><body style="font:20px/1.5 sans-serif;max-width:34em;margin:3em auto;padding:0 1em">';
    echo $writable
        ? '<h1>✅ Tout est prêt</h1><p>Le NAS peut garder la progression de L’Académie. Copiez l’adresse de cette page dans l’espace parent de l’application.</p>'
        : '<h1>⚠️ Il manque une autorisation</h1><p>Le NAS lit bien ce fichier, mais il ne peut pas encore écrire dans le dossier. Donnez au groupe « http » le droit de lecture et d’écriture sur le dossier « web », puis rechargez cette page.</p>';
    exit;
}
if (!is_string($id) || !preg_match('/\A[0-9a-f]{64}\z/', $id)) send(['error' => 'id']);
if (!$writable) send(['error' => 'permission']);
$file = "$dir/$id.php";

if ($method === 'GET') {
    $save = readSave($file);
    send($save ?? ['rev' => 0]);
}
if ($method !== 'POST') send(['error' => 'method']);
$text = file_get_contents('php://input', false, null, 0, MAX_BYTES + 1);
if ($text === false || strlen($text) > MAX_BYTES) send(['error' => 'too large']);
$body = json_decode($text, true);
if (!is_array($body) || !is_int($body['base'] ?? null) || !is_string($body['data'] ?? null) || !preg_match('#\A[A-Za-z0-9+/=]+\z#', $body['data'])) send(['error' => 'format']);

// Un seul appareil écrit à la fois.
$lock = fopen("$dir/verrou.php", 'c');
if (!$lock || !flock($lock, LOCK_EX)) send(['error' => 'permission']);
$current = readSave($file);
if ($current === null && count(glob("$dir/*.php")) > MAX_FAMILIES) send(['error' => 'full']);
if (($current['rev'] ?? 0) !== $body['base']) send(['conflict' => true]);
// Une copie par jour, gardée deux semaines, au cas où.
if ($current !== null) {
    $copies = "$dir/copies";
    if (is_dir($copies) || @mkdir($copies, 0770)) {
        $copy = "$copies/$id-" . date('Ymd') . '.php';
        if (!is_file($copy)) copy($file, $copy);
        foreach (glob("$copies/$id-*.php") as $old) if (filemtime($old) < time() - KEEP_DAYS * 86400) unlink($old);
    }
}
$rev = $body['base'] + 1;
if (!writeSave($file, GUARD . json_encode(['rev' => $rev, 'data' => $body['data']]))) send(['error' => 'permission']);
send(['rev' => $rev]);
