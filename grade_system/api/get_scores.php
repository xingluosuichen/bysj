<?php
// grade_system/api/get_scores.php
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "仅支持 GET 请求"]);
    exit;
}

$studentId = $_GET['student_id'] ?? '';

if (empty($studentId)) {
    http_response_code(400);
    echo json_encode(["error" => "学生ID不能为空"]);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT s.subject, sc.score 
        FROM scores sc 
        JOIN subjects s ON sc.subject_id = s.id 
        WHERE sc.student_id = ?
        ORDER BY s.subject
    ");
    $stmt->execute([$studentId]);
    $scores = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        "success" => true,
        "scores" => $scores
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "数据库错误: " . $e->getMessage()]);
}
?>