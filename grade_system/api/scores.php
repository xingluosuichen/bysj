<?php
// grade_system/api/scores.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/auth.php';

requireRole(['teacher', 'admin']);

$input = json_decode(file_get_contents('php://input'), true);

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // 获取所有成绩（同 get_all_scores.php）
        $stmt = $pdo->query("
            SELECT u.username as student_id, u.name as student_name, s.subject, sc.score, sc.id as score_id
            FROM scores sc
            JOIN users u ON sc.student_id = u.id
            JOIN subjects s ON sc.subject_id = s.id
            ORDER BY u.username, s.subject
        ");
        echo json_encode(['success' => true, 'scores' => $stmt->fetchAll()]);

    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $studentId = (int)($input['student_id'] ?? 0);
        $subjectId = (int)($input['subject_id'] ?? 0);
        $score = floatval($input['score'] ?? -1);

        if ($studentId <= 0 || $subjectId <= 0 || $score < 0 || $score > 100) {
            throw new Exception('参数无效');
        }

        // 检查学生是否存在且是 student 角色
        $userCheck = $pdo->prepare("SELECT id FROM users WHERE id = ? AND role = 'student'");
        $userCheck->execute([$studentId]);
        if (!$userCheck->fetch()) throw new Exception('学生不存在');

        $stmt = $pdo->prepare("
            INSERT INTO scores (student_id, subject_id, score)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE score = ?
        ");
        $stmt->execute([$studentId, $subjectId, $score, $score]);
        echo json_encode(['success' => true, 'message' => '成绩保存成功']);

    } elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // 更新成绩
        $scoreId = (int)($input['id'] ?? 0);
        $score = floatval($input['score'] ?? -1);

        if ($scoreId <= 0 || $score < 0 || $score > 100) {
            throw new Exception('参数无效');
        }

        $stmt = $pdo->prepare("UPDATE scores SET score = ? WHERE id = ?");
        $stmt->execute([$score, $scoreId]);
        echo json_encode(['success' => true, 'message' => '成绩更新成功']);

    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $scoreId = (int)($_GET['id'] ?? 0);
        if ($scoreId <= 0) throw new Exception('无效成绩ID');
        $pdo->prepare("DELETE FROM scores WHERE id = ?")->execute([$scoreId]);
        echo json_encode(['success' => true, 'message' => '成绩删除成功']);
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
?>