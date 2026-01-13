<?php
// grade_system/api/get_all_scores.php
header('Content-Type: application/json; charset=utf-8');
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "仅支持 GET 请求"]);
    exit;
}

try {
    // 注意：st 是 users 表，且我们只关心 role='student' 的用户（可选）
    $stmt = $pdo->prepare("
        SELECT 
            st.username as student_id, 
            st.name as student_name, 
            sub.subject, 
            sc.score
        FROM scores sc
        JOIN users st ON sc.student_id = st.id AND st.role = 'student'
        JOIN subjects sub ON sc.subject_id = sub.id
        ORDER BY st.username, sub.subject
    ");
    $stmt->execute();
    $scores = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        "success" => true,
        "scores" => $scores
    ]);
} catch (PDOException $e) {
    error_log("get_all_scores error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "数据库查询失败"]);
}
?>