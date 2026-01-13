<?php
// grade_system/api/subjects.php
header('Content-Type: application/json; charset=utf-8');
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "仅支持 GET 请求"]);
    exit;
}

try {
    $stmt = $pdo->query("SELECT id, subject FROM subjects ORDER BY subject");
    $subjects = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        "success" => true,
        "subjects" => $subjects
    ]);
} catch (PDOException $e) {
    error_log("get_subjects error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "数据库查询失败"]);
}
?>