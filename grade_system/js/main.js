// grade_system/public/js/main.js
import { login, getStudentScores, getAllScores, addScore, updateScore, deleteScore, getAllStudents, getAllSubjects } from './api.js';

// ========== index.html 逻辑 ==========
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const messageEl = document.getElementById('message');

        if (!username || !password) {
            messageEl.textContent = '请输入用户名和密码';
            messageEl.className = 'error';
            messageEl.style.display = 'block';
            return;
        }

        try {
            messageEl.textContent = '登录中...';
            messageEl.className = 'success';
            messageEl.style.display = 'block';

            const result = await login(username, password);
            
            if (result.success) {
                localStorage.setItem('user', JSON.stringify(result.user));
                localStorage.setItem('token', result.token);
                
                // 根据用户角色跳转
                if (result.user.role === 'admin') {
                    window.location.href = 'admin.html';
                } else if (result.user.role === 'student') {
                    window.location.href = 'dashboard.html';
                } else if (result.user.role === 'teacher') {
                    window.location.href = 'teacher.html';
                } else {
                    messageEl.textContent = '未知用户角色';
                    messageEl.className = 'error';
                }
            } else {
                messageEl.textContent = result.message || '登录失败';
                messageEl.className = 'error';
            }
        } catch (err) {
            console.error('登录请求失败:', err);
            messageEl.textContent = '网络错误，请检查 XAMPP 是否运行';
            messageEl.className = 'error';
        }
    });
}

// ========== dashboard.html 逻辑 ==========
if (document.getElementById('userName')) {
    (async () => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (!userStr || !token) {
            alert('请先登录！');
            window.location.href = 'index.html';
            return;
        }

        try {
            const user = JSON.parse(userStr);
            
            // 显示用户信息
            document.getElementById('userName').textContent = `欢迎您，${user.name}`;
            
            // 设置退出按钮
            document.getElementById('logoutBtn').addEventListener('click', () => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'index.html';
            });

            // 根据角色显示不同内容
            if (user.role === 'student') {
                document.getElementById('studentView').style.display = 'block';
                
                try {
                    const result = await getStudentScores(user.id);
                    const tbody = document.querySelector('#scoreTable tbody');
                    if (result.success && Array.isArray(result.scores)) {
                        if (result.scores.length > 0) {
                            tbody.innerHTML = result.scores.map(s =>
                                `<tr>
                                    <td>${s.subject}</td>
                                    <td>${s.score}</td>
                                </tr>`
                            ).join('');
                        } else {
                            tbody.innerHTML = '<tr><td colspan="2">暂无成绩记录</td></tr>';
                        }
                    } else {
                        tbody.innerHTML = '<tr><td colspan="2">加载成绩失败</td></tr>';
                    }
                } catch (err) {
                    console.error('加载成绩失败:', err);
                    document.querySelector('#scoreTable tbody').innerHTML = 
                        '<tr><td colspan="2">网络错误，请重试</td></tr>';
                }
                
            } else if (user.role === 'teacher') {
                document.getElementById('teacherView').style.display = 'block';
                
                try {
                    const result = await getAllScores();
                    const tbody = document.querySelector('#studentScoreTable tbody');
                    if (result.success && Array.isArray(result.scores)) {
                        if (result.scores.length > 0) {
                            tbody.innerHTML = result.scores.map(s =>
                                `<tr>
                                    <td>${s.student_id}</td>
                                    <td>${s.student_name}</td>
                                    <td>${s.subject}</td>
                                    <td>${s.score}</td>
                                </tr>`
                            ).join('');
                        } else {
                            tbody.innerHTML = '<tr><td colspan="4">暂无成绩记录</td></tr>';
                        }
                    } else {
                        tbody.innerHTML = '<tr><td colspan="4">加载成绩失败</td></tr>';
                    }
                } catch (err) {
                    console.error('加载成绩失败:', err);
                    document.querySelector('#studentScoreTable tbody').innerHTML = 
                        '<tr><td colspan="4">网络错误，请重试</td></tr>';
                }
            } else {
                // 无效角色
                alert('无效的用户角色');
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'index.html';
            }

        } catch (e) {
            console.error('用户数据解析错误:', e);
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            window.location.href = 'index.html';
        }
    })();
}

// ========== admin.html 逻辑 ==========
if (document.getElementById('welcomeText')) {
    (async () => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (!userStr || !token) {
            alert('请先登录！');
            window.location.href = 'index.html';
            return;
        }

        try {
            const user = JSON.parse(userStr);
            
            // 设置欢迎文字
            document.getElementById('welcomeText').textContent = `欢迎您，管理员 ${user.name}`;
            
            // 设置退出按钮
            document.getElementById('logoutBtn').addEventListener('click', () => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'index.html';
            });

            // 初始化选项卡切换
            const tabs = document.querySelectorAll('.tab');
            const tabContents = document.querySelectorAll('.tab-content');
            
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    const tabName = tab.getAttribute('data-tab');
                    
                    // 更新激活的选项卡
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    
                    // 更新显示的内容区域
                    tabContents.forEach(content => {
                        content.classList.remove('active');
                        if (content.id === tabName) {
                            content.classList.add('active');
                        }
                    });
                });
            });

            // 加载学生和科目数据
            const students = await getAllStudents();
            const subjects = await getAllSubjects();
            
            const studentSelect = document.getElementById('studentSelect');
            const subjectSelect = document.getElementById('subjectSelect');
            
            if (students.success) {
                students.students.forEach(student => {
                    const option = document.createElement('option');
                    option.value = student.id;
                    option.textContent = `${student.username} - ${student.name}`;
                    studentSelect.appendChild(option);
                });
            }
            
            if (subjects.success) {
                subjects.subjects.forEach(subject => {
                    const option = document.createElement('option');
                    option.value = subject.id;
                    option.textContent = subject.subject;
                    subjectSelect.appendChild(option);
                });
            }

            // 绑定按钮事件
            document.getElementById('saveScoreBtn').addEventListener('click', async () => {
                const studentId = document.getElementById('studentSelect').value;
                const subjectId = document.getElementById('subjectSelect').value;
                const score = document.getElementById('scoreInput').value;
                
                if (!studentId || !subjectId || !score) {
                    showMessage('请填写完整信息', 'error', 'messageManage');
                    return;
                }
                
                try {
                    const result = await addScore({
                        student_id: parseInt(studentId),
                        subject_id: parseInt(subjectId),
                        score: parseFloat(score)
                    });
                    
                    if (result.success) {
                        showMessage('成绩保存成功', 'success', 'messageManage');
                        loadScores(); // 重新加载成绩列表
                        resetForm();
                    } else {
                        showMessage(result.error || '保存失败', 'error', 'messageManage');
                    }
                } catch (error) {
                    showMessage('网络错误：' + error.message, 'error', 'messageManage');
                }
            });

            document.getElementById('cancelEditBtn').addEventListener('click', resetForm);
            
            // 搜索功能
            document.getElementById('searchInput').addEventListener('input', filterScores);
            
            // 加载初始数据
            loadScores();
            loadAllScores();

        } catch (e) {
            console.error('管理员页面加载错误:', e);
            alert('页面加载失败，请重新登录');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            window.location.href = 'index.html';
        }
    })();
}

// ========== teacher.html 逻辑 ==========
if (document.getElementById('teacherWelcome')) {
    (async () => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (!userStr || !token) {
            alert('请先登录！');
            window.location.href = 'index.html';
            return;
        }

        try {
            const user = JSON.parse(userStr);
            
            // 显示用户信息
            document.getElementById('teacherWelcome').textContent = `欢迎您，教师 ${user.name}`;
            
            // 设置退出按钮
            document.getElementById('teacherLogoutBtn').addEventListener('click', () => {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = 'index.html';
            });

            // 加载学生和科目数据
            const students = await getAllStudents();
            const subjects = await getAllSubjects();
            
            const studentSelect = document.getElementById('teacherStudentSelect');
            const subjectSelect = document.getElementById('teacherSubjectSelect');
            
            if (students.success) {
                students.students.forEach(student => {
                    const option = document.createElement('option');
                    option.value = student.id;
                    option.textContent = `${student.username} - ${student.name}`;
                    studentSelect.appendChild(option);
                });
            }
            
            if (subjects.success) {
                subjects.subjects.forEach(subject => {
                    const option = document.createElement('option');
                    option.value = subject.id;
                    option.textContent = subject.subject;
                    subjectSelect.appendChild(option);
                });
            }

            // 绑定按钮事件
            document.getElementById('teacherSaveBtn').addEventListener('click', async () => {
                const studentId = document.getElementById('teacherStudentSelect').value;
                const subjectId = document.getElementById('teacherSubjectSelect').value;
                const score = document.getElementById('teacherScoreInput').value;
                
                if (!studentId || !subjectId || !score) {
                    showMessage('请填写完整信息', 'error', 'teacherMessage');
                    return;
                }
                
                try {
                    const result = await addScore({
                        student_id: parseInt(studentId),
                        subject_id: parseInt(subjectId),
                        score: parseFloat(score)
                    });
                    
                    if (result.success) {
                        showMessage('成绩保存成功', 'success', 'teacherMessage');
                        loadTeacherScores(); // 重新加载成绩列表
                        resetTeacherForm();
                    } else {
                        showMessage(result.error || '保存失败', 'error', 'teacherMessage');
                    }
                } catch (error) {
                    showMessage('网络错误：' + error.message, 'error', 'teacherMessage');
                }
            });

            document.getElementById('teacherCancelBtn').addEventListener('click', resetTeacherForm);
            
            // 加载初始数据
            loadTeacherScores();

        } catch (e) {
            console.error('教师页面加载错误:', e);
            alert('页面加载失败，请重新登录');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            window.location.href = 'index.html';
        }
    })();
}

// 通用辅助函数
function showMessage(message, type, elementId) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 3000);
}

function resetForm() {
    document.getElementById('studentSelect').value = '';
    document.getElementById('subjectSelect').value = '';
    document.getElementById('scoreInput').value = '';
}

function resetTeacherForm() {
    document.getElementById('teacherStudentSelect').value = '';
    document.getElementById('teacherSubjectSelect').value = '';
    document.getElementById('teacherScoreInput').value = '';
}

// 加载成绩数据
async function loadScores() {
    try {
        const result = await getAllScores();
        const tbody = document.getElementById('scoresTbody');
        
        if (result.success && Array.isArray(result.scores)) {
            tbody.innerHTML = result.scores.map(score => `
                <tr data-id="${score.score_id}">
                    <td>${score.student_id}</td>
                    <td>${score.student_name}</td>
                    <td>${score.subject}</td>
                    <td>${score.score}</td>
                    <td class="actions-cell">
                        <button class="btn btn-primary edit-btn" data-id="${score.score_id}">编辑</button>
                        <button class="btn btn-danger delete-btn" data-id="${score.score_id}">删除</button>
                    </td>
                </tr>
            `).join('');
            
            // 绑定编辑和删除按钮事件
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const scoreId = e.target.getAttribute('data-id');
                    editScore(scoreId);
                });
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const scoreId = e.target.getAttribute('data-id');
                    deleteScoreConfirm(scoreId);
                });
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="5">暂无成绩记录</td></tr>';
        }
    } catch (error) {
        console.error('加载成绩失败:', error);
        document.getElementById('scoresTbody').innerHTML = '<tr><td colspan="5">加载失败</td></tr>';
    }
}

async function loadAllScores() {
    try {
        const result = await getAllScores();
        const tbody = document.getElementById('allScoresTbody');
        
        if (result.success && Array.isArray(result.scores)) {
            tbody.innerHTML = result.scores.map(score => `
                <tr>
                    <td>${score.student_id}</td>
                    <td>${score.student_name}</td>
                    <td>${score.subject}</td>
                    <td>${score.score}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="4">暂无成绩记录</td></tr>';
        }
    } catch (error) {
        console.error('加载成绩失败:', error);
        document.getElementById('allScoresTbody').innerHTML = '<tr><td colspan="4">加载失败</td></tr>';
    }
}

async function loadTeacherScores() {
    try {
        const result = await getAllScores();
        const tbody = document.getElementById('teacherScoresTbody');
        
        if (result.success && Array.isArray(result.scores)) {
            tbody.innerHTML = result.scores.map(score => `
                <tr data-id="${score.score_id}">
                    <td>${score.student_id}</td>
                    <td>${score.student_name}</td>
                    <td>${score.subject}</td>
                    <td>${score.score}</td>
                    <td class="actions-cell">
                        <button class="btn btn-primary teacher-edit-btn" data-id="${score.score_id}">编辑</button>
                        <button class="btn btn-danger teacher-delete-btn" data-id="${score.score_id}">删除</button>
                    </td>
                </tr>
            `).join('');
            
            // 绑定编辑和删除按钮事件
            document.querySelectorAll('.teacher-edit-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const scoreId = e.target.getAttribute('data-id');
                    editScore(scoreId);
                });
            });
            
            document.querySelectorAll('.teacher-delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const scoreId = e.target.getAttribute('data-id');
                    deleteScoreConfirm(scoreId);
                });
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="5">暂无成绩记录</td></tr>';
        }
    } catch (error) {
        console.error('加载成绩失败:', error);
        document.getElementById('teacherScoresTbody').innerHTML = '<tr><td colspan="5">加载失败</td></tr>';
    }
}

// 编辑成绩
async function editScore(scoreId) {
    try {
        // 这里需要从服务器获取具体成绩数据
        const result = await getAllScores();
        if (result.success) {
            const scoreData = result.scores.find(s => s.score_id == scoreId);
            if (scoreData) {
                // 填充表单
                document.getElementById('studentSelect').value = scoreData.student_id;
                // 需要通过学生ID获取学生对象来设置下拉框
                const students = await getAllStudents();
                if (students.success) {
                    const studentObj = students.students.find(s => s.id == scoreData.student_id);
                    if (studentObj) {
                        document.getElementById('studentSelect').value = studentObj.id;
                    }
                }
                
                // 获取科目ID
                const subjects = await getAllSubjects();
                if (subjects.success) {
                    const subjectObj = subjects.subjects.find(s => s.subject === scoreData.subject);
                    if (subjectObj) {
                        document.getElementById('subjectSelect').value = subjectObj.id;
                    }
                }
                
                document.getElementById('scoreInput').value = scoreData.score;
            }
        }
    } catch (error) {
        console.error('编辑成绩失败:', error);
    }
}

// 删除成绩确认
async function deleteScoreConfirm(scoreId) {
    if (confirm('确定要删除这条成绩记录吗？')) {
        try {
            const result = await deleteScore(scoreId);
            if (result.success) {
                showMessage('删除成功', 'success', 'messageManage');
                loadScores(); // 重新加载成绩列表
            } else {
                showMessage(result.error || '删除失败', 'error', 'messageManage');
            }
        } catch (error) {
            showMessage('网络错误：' + error.message, 'error', 'messageManage');
        }
    }
}

// 搜索功能
function filterScores() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#scoresTable tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}