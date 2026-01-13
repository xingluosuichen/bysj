<?php
// grade_system/api/users.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/auth.php';

requireRole(['admin']);

$action = $_GET['action'] ?? '';
$type = $_GET['type'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($action === 'list') {
            if ($type === 'student') {
                // 只返回学生
                $stmt = $pdo->query("SELECT id, username, name FROM users WHERE role = 'student' ORDER BY username");
            } else {
                // 返回所有用户
                $stmt = $pdo->query("SELECT id, username, name, role FROM users ORDER BY role, username");
            }
            echo json_encode(['success' => true, 'users' => $stmt->fetchAll()]);
        }

    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if ($action === 'add') {
            $username = trim($input['username'] ?? '');
            $name = trim($input['name'] ?? '');
            $password = $input['password'] ?? '';
            $role = $input['role'] ?? '';

            if (!$username || !$name || !$password || !in_array($role, ['admin', 'teacher', 'student'])) {
                throw new Exception('参数无效');
            }

            $check = $pdo->prepare("SELECT id FROM users WHERE username = ?");
            $check->execute([$username]);
            if ($check->fetch()) throw new Exception('用户名已存在');

            $hash = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("INSERT INTO users (username, name, password_hash, role) VALUES (?, ?, ?, ?)");
            $stmt->execute([$username, $name, $hash, $role]);
            echo json_encode(['success' => true, 'message' => '用户添加成功']);

        } elseif ($action === 'update') {
            $id = (int)($input['id'] ?? 0);
            $name = trim($input['name'] ?? '');
            $role = $input['role'] ?? '';
            if (!$id || !$name || !in_array($role, ['admin', 'teacher', 'student'])) {
                throw new Exception('参数无效');
            }
            $stmt = $pdo->prepare("UPDATE users SET name = ?, role = ? WHERE id = ?");
            $stmt->execute([$name, $role, $id]);
            echo json_encode(['success' => true]);

        } elseif ($action === 'reset_password') {
            $id = (int)($input['id'] ?? 0);
            $newPassword = $input['new_password'] ?? '';
            if (!$id || strlen($newPassword) < 6) throw new Exception('密码至少6位');
            $hash = password_hash($newPassword, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
            $stmt->execute([$hash, $id]);
            echo json_encode(['success' => true, 'message' => '密码重置成功']);
        }

    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        if ($action === 'delete') {
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) throw new Exception('无效ID');
            if ($id == getCurrentUser()['id']) throw new Exception('不能删除自己');
            $pdo->prepare("DELETE FROM users WHERE id = ?")->execute([$id]);
            echo json_encode(['success' => true, 'message' => '用户删除成功']);
        }
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
?>