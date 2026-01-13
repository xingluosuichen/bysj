-- 删除旧数据库
DROP DATABASE IF EXISTS grade_system;
CREATE DATABASE grade_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE grade_system;

-- 用户表：支持 admin / teacher / student
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'teacher', 'student') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 科目表
CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(100) UNIQUE NOT NULL
);

-- 成绩表
CREATE TABLE scores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    subject_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE(student_id, subject_id) -- 防止重复录入同一科目成绩
);

-- 插入测试数据
INSERT INTO users (username, name, password_hash, role) VALUES
-- 管理员
('admin', '系统管理员', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
-- 学生
('s001', '张三', '$2y$10$TOyJynJt7JkTxsEMXwi8xe3YAt6JaVvSX6QAnVHGbmTi1IEe4GpTW', 'student'),
('s002', '李四', '$2y$10$KdZtTqNkzVQxRJX9m7lL.eiWvF1nUu3Yr6SbGvWzOeHjIaPqRlM5C', 'student'),
-- 教师
('t001', '赵老师', '$2y$10$ZGGsC.vwkQ90EPbL9CSQvOH7j/baTvT3uvmqOJDare7ACXm5w.0PO', 'teacher');

INSERT INTO subjects (subject) VALUES ('数学'), ('语文'), ('英语');

INSERT INTO scores (student_id, subject_id, score) VALUES
(2, 1, 95.50), (2, 2, 88.00), (2, 3, 92.00),
(3, 1, 78.50), (3, 2, 85.00), (3, 3, 89.00);