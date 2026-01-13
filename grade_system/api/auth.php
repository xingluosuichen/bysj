<?php
// grade_system/api/auth.php
require_once __DIR__ . '/db_connect.php';

session_start();

function requireRole($allowedRoles) {
    if (!isset($_SESSION['user']) || !in_array($_SESSION['user']['role'], $allowedRoles)) {
        http_response_code(403);
        echo json_encode(['error' => '权限不足']);
        exit;
    }
}

function getCurrentUser() {
    return $_SESSION['user'] ?? null;
}
?>