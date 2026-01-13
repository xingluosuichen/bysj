// grade_system/public/js/api.js

// 动态获取 API 基础路径，避免硬编码 host
const API_BASE = '/grade_system/api';

/**
 * 登录接口
 */
export async function login(username, password) {
    const response = await fetch(`${API_BASE}/login.php`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
        } catch (e) {
            // 忽略 JSON 解析失败
        }
        throw new Error(errorMessage);
    }

    return await response.json();
}

/**
 * 获取学生个人成绩
 */
export async function getStudentScores(studentId) {
    const response = await fetch(`${API_BASE}/get_scores.php?student_id=${studentId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`获取成绩失败: HTTP ${response.status}`);
    }
    return await response.json();
}

/**
 * 获取所有学生成绩（教师专用）
 */
export async function getAllScores() {
    const response = await fetch(`${API_BASE}/get_all_scores.php`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`获取所有成绩失败: HTTP ${response.status}`);
    }
    return await response.json();
}

/**
 * 添加成绩
 */
export async function addScore(data) {
    const response = await fetch(`${API_BASE}/scores.php`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(`添加成绩失败: HTTP ${response.status}`);
    }
    return await response.json();
}

/**
 * 删除成绩
 */
export async function deleteScore(scoreId) {
    const response = await fetch(`${API_BASE}/scores.php?id=${scoreId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`删除成绩失败: HTTP ${response.status}`);
    }
    return await response.json();
}

/**
 * 获取所有学生
 */
export async function getAllStudents() {
    const response = await fetch(`${API_BASE}/users.php?action=list&type=student`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`获取学生列表失败: HTTP ${response.status}`);
    }
    return await response.json();
}

/**
 * 获取所有科目
 */
export async function getAllSubjects() {
    const response = await fetch(`${API_BASE}/subjects.php`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`获取科目列表失败: HTTP ${response.status}`);
    }
    return await response.json();
}