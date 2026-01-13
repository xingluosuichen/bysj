<?php
session_start();
// 设置响应头为 JSON
header('Content-Type: application/json; charset=utf-8');

// 仅允许 POST 请求
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['error' => '仅支持 POST 请求']);
    exit;
}

// 读取前端发送的 JSON 数据
$input = json_decode(file_get_contents('php://input'), true);

$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

// 验证输入
if (!$username || !$password) {
    http_response_code(400);
    echo json_encode(['error' => '用户名和密码不能为空']);
    exit;
}

try {
    // 连接数据库（根据您的 XAMPP 配置）
    $pdo = new PDO(
        'mysql:host=localhost;dbname=grade_system;charset=utf8mb4',
        'root',   // MySQL 用户名（XAMPP 默认是 root）
        '',       // MySQL 密码（XAMPP 默认为空）
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

    // 查询用户（统一 users 表）
    $stmt = $pdo->prepare("SELECT id, name, role, password_hash FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    // 验证用户是否存在且密码正确
    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => '用户名或密码错误']);
        exit;
    }



    // 在验证成功后：
    $_SESSION['user'] = [
         'id' => $user['id'],
        'username' => $username,
        'name' => $user['name'],
        'role' => $user['role']
    ];

    

    // 登录成功：启动会话并返回用户信息
    
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['role'] = $user['role'];

    // 可选：生成简单 token（用于前端识别登录状态）
    $token = bin2hex(random_bytes(16));
    $_SESSION['auth_token'] = $token;

    // 返回成功响应（不包含密码）
    unset($user['password_hash']);
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user['id'],
            'username' => $username,
            'name' => $user['name'],
            'role' => $user['role']
        ],
        'token' => $token
    ]);

} catch (PDOException $e) {
    // 数据库连接或查询错误
    error_log("Database error in login.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => '服务器内部错误（数据库）']);
} catch (Exception $e) {
    // 其他异常
    error_log("General error in login.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => '服务器内部错误']);
}
?>