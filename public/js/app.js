// API Configuration
const API_URL = 'http://localhost:3000/api';
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let currentWorkspace = null;
let currentProject = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    showSection('home');
});

// Authentication
function checkAuth() {
    if (authToken && currentUser) {
        document.getElementById('auth-nav').classList.add('hidden');
        document.getElementById('user-nav').classList.remove('hidden');
        document.getElementById('user-name').textContent = currentUser.full_name;
    } else {
        document.getElementById('auth-nav').classList.remove('hidden');
        document.getElementById('user-nav').classList.add('hidden');
    }
}

// Handle Login
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            showNotification('Login successful!', 'success');
            checkAuth();
            showSection('dashboard');
            loadDashboard();
        } else {
            showNotification(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    }
}

// Handle Register
async function handleRegister(event) {
    event.preventDefault();

    const username = document.getElementById('reg-username').value;
    const full_name = document.getElementById('reg-fullname').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, full_name, email, phone, password })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Registration successful! Please login.', 'success');
            showSection('login');
        } else {
            showNotification(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed. Please try again.', 'error');
    }
}

// Logout
function logout() {
    authToken = null;
    currentUser = null;
    currentWorkspace = null;
    currentProject = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    checkAuth();
    showSection('home');
    showNotification('Logged out successfully', 'success');
}

// Load Dashboard
async function loadDashboard() {
    if (!authToken) {
        showNotification('Please login to view dashboard', 'error');
        showSection('login');
        return;
    }

    try {
        // Load workspaces
        const workspacesResponse = await fetch(`${API_URL}/workspaces`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const workspaces = await workspacesResponse.json();

        // Display workspaces
        displayWorkspaces(workspaces, 'workspaces-grid');

        // Calculate stats (simplified - you can enhance this)
        document.getElementById('stat-total-tasks').textContent = '0';
        document.getElementById('stat-in-progress').textContent = '0';
        document.getElementById('stat-completed').textContent = '0';
        document.getElementById('stat-projects').textContent = workspaces.reduce((sum, w) => sum + (w.project_count || 0), 0);
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showNotification('Failed to load dashboard', 'error');
    }
}

// Load Workspaces
async function loadWorkspaces() {
    if (!authToken) {
        showNotification('Please login to view workspaces', 'error');
        showSection('login');
        return;
    }

    const grid = document.getElementById('workspaces-list');
    grid.innerHTML = '<div class="flex-center" style="grid-column: 1/-1; padding: 3rem;"><div class="spinner"></div></div>';

    try {
        const response = await fetch(`${API_URL}/workspaces`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const workspaces = await response.json();

        displayWorkspaces(workspaces, 'workspaces-list');
    } catch (error) {
        console.error('Error loading workspaces:', error);
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--error);">Failed to load workspaces</div>';
    }
}

// Display Workspaces
function displayWorkspaces(workspaces, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (workspaces.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">No workspaces found. Create one to get started!</div>';
        return;
    }

    workspaces.forEach(workspace => {
        const card = document.createElement('div');
        card.className = 'workspace-card';
        card.onclick = () => viewWorkspace(workspace.id);

        card.innerHTML = `
            <div class="workspace-card-header">
                <div>
                    <h3 class="workspace-card-title">${workspace.name}</h3>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">${workspace.description || 'No description'}</p>
                </div>
                <div style="font-size: 2rem;">📁</div>
            </div>
            <div class="workspace-card-stats">
                <div class="workspace-stat">
                    <span class="workspace-stat-value">${workspace.project_count || 0}</span>
                    <span class="workspace-stat-label">Projects</span>
                </div>
                <div class="workspace-stat">
                    <span class="workspace-stat-value">${workspace.member_count || 0}</span>
                    <span class="workspace-stat-label">Members</span>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}

// View Workspace
async function viewWorkspace(workspaceId) {
    currentWorkspace = workspaceId;
    showSection('workspace-detail');

    try {
        // Load workspace details
        const workspaceResponse = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const workspace = await workspaceResponse.json();

        document.getElementById('workspace-name').textContent = workspace.name;
        document.getElementById('workspace-description').textContent = workspace.description || '';

        // Load projects
        const projectsResponse = await fetch(`${API_URL}/projects/workspace/${workspaceId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const projects = await projectsResponse.json();

        displayProjects(projects);
    } catch (error) {
        console.error('Error loading workspace:', error);
        showNotification('Failed to load workspace', 'error');
    }
}

// Display Projects
function displayProjects(projects) {
    const grid = document.getElementById('projects-grid');
    grid.innerHTML = '';

    if (projects.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">No projects found. Create one to get started!</div>';
        return;
    }

    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.style.setProperty('--project-color', project.color || '#6366f1');
        card.onclick = () => viewProject(project.id);

        const progress = project.task_count > 0 ? (project.completed_tasks / project.task_count) * 100 : 0;

        card.innerHTML = `
            <h3 class="project-card-title">${project.name}</h3>
            <p class="project-card-description">${project.description || 'No description'}</p>
            <div class="project-card-progress">
                <div style="display: flex; justify-content: space-between; font-size: 0.875rem; color: var(--text-secondary);">
                    <span>Progress</span>
                    <span>${Math.round(progress)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-bar-fill" style="width: ${progress}%;"></div>
                </div>
            </div>
            <div class="project-card-footer">
                <span>${project.task_count || 0} tasks</span>
                <span>${project.completed_tasks || 0} completed</span>
            </div>
        `;

        // Set color accent
        card.querySelector('.project-card::before')?.style.setProperty('background', project.color);

        grid.appendChild(card);
    });
}

// View Project (Kanban Board)
async function viewProject(projectId) {
    currentProject = projectId;
    showSection('project-detail');

    try {
        // Load project details
        const projectResponse = await fetch(`${API_URL}/projects/${projectId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const project = await projectResponse.json();

        document.getElementById('project-name').textContent = project.name;
        document.getElementById('project-description').textContent = project.description || '';

        // Load tasks
        const tasksResponse = await fetch(`${API_URL}/tasks/project/${projectId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const tasks = await tasksResponse.json();

        // Display Kanban board
        displayKanbanBoard(project.lists, tasks);
    } catch (error) {
        console.error('Error loading project:', error);
        showNotification('Failed to load project', 'error');
    }
}

// Display Kanban Board
function displayKanbanBoard(lists, tasks) {
    const board = document.getElementById('kanban-board');
    board.innerHTML = '';

    if (!lists || lists.length === 0) {
        board.innerHTML = '<div style="padding: 3rem; color: var(--text-secondary);">No lists found. Create a list to organize your tasks!</div>';
        return;
    }

    lists.forEach(list => {
        const listTasks = tasks.filter(task => task.list_id === list.id);
        const listElement = createKanbanList(list, listTasks);
        board.appendChild(listElement);
    });
}

// Create Kanban List
function createKanbanList(list, tasks) {
    const listElement = document.createElement('div');
    listElement.className = 'kanban-list';

    const tasksHTML = tasks.map(task => `
        <div class="task-card" onclick="viewTask(${task.id})">
            <div class="task-card-title">${task.name}</div>
            ${task.description ? `<p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem;">${task.description.substring(0, 100)}${task.description.length > 100 ? '...' : ''}</p>` : ''}
            <div class="task-card-meta">
                <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                ${task.assigned_to_name ? `<span style="font-size: 0.75rem; color: var(--text-secondary);">👤 ${task.assigned_to_name}</span>` : ''}
                ${task.due_date ? `<span style="font-size: 0.75rem; color: var(--text-secondary);">📅 ${new Date(task.due_date).toLocaleDateString()}</span>` : ''}
            </div>
        </div>
    `).join('');

    listElement.innerHTML = `
        <div class="kanban-list-header">
            <span class="kanban-list-title">${list.name}</span>
            <span class="kanban-list-count">${tasks.length}</span>
        </div>
        <div class="kanban-tasks">
            ${tasksHTML || '<p style="color: var(--text-secondary); font-size: 0.875rem; text-align: center; padding: 1rem;">No tasks</p>'}
        </div>
    `;

    return listElement;
}

// View Task (placeholder - you can expand this)
function viewTask(taskId) {
    showNotification(`Task ${taskId} clicked - Task detail view coming soon!`, 'success');
}

// Show Create Workspace Modal
function showCreateWorkspaceModal() {
    if (!authToken) {
        showNotification('Please login to create a workspace', 'error');
        showSection('login');
        return;
    }
    document.getElementById('create-workspace-modal').classList.add('active');
}

// Handle Create Workspace
async function handleCreateWorkspace(event) {
    event.preventDefault();

    const name = document.getElementById('workspace-name-input').value;
    const description = document.getElementById('workspace-description-input').value;

    try {
        const response = await fetch(`${API_URL}/workspaces`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ name, description })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Workspace created successfully!', 'success');
            closeModal('create-workspace-modal');
            document.getElementById('create-workspace-form').reset();
            loadDashboard();
        } else {
            showNotification(data.error || 'Failed to create workspace', 'error');
        }
    } catch (error) {
        console.error('Error creating workspace:', error);
        showNotification('Failed to create workspace', 'error');
    }
}

// Show Create Project Modal
function showCreateProjectModal() {
    if (!currentWorkspace) {
        showNotification('Please select a workspace first', 'error');
        return;
    }
    document.getElementById('create-project-modal').classList.add('active');
}

// Handle Create Project
async function handleCreateProject(event) {
    event.preventDefault();

    const name = document.getElementById('project-name-input').value;
    const description = document.getElementById('project-description-input').value;
    const color = document.getElementById('project-color-input').value;

    try {
        const response = await fetch(`${API_URL}/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                workspace_id: currentWorkspace,
                name,
                description,
                color
            })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Project created successfully!', 'success');
            closeModal('create-project-modal');
            document.getElementById('create-project-form').reset();
            viewWorkspace(currentWorkspace);
        } else {
            showNotification(data.error || 'Failed to create project', 'error');
        }
    } catch (error) {
        console.error('Error creating project:', error);
        showNotification('Failed to create project', 'error');
    }
}

// Show Create Task Modal
async function showCreateTaskModal() {
    if (!currentProject) {
        showNotification('Please select a project first', 'error');
        return;
    }

    // Load lists for the select dropdown
    try {
        const response = await fetch(`${API_URL}/lists/project/${currentProject}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const lists = await response.json();

        const select = document.getElementById('task-list-input');
        select.innerHTML = '<option value="">Select a list</option>';
        lists.forEach(list => {
            const option = document.createElement('option');
            option.value = list.id;
            option.textContent = list.name;
            select.appendChild(option);
        });

        document.getElementById('create-task-modal').classList.add('active');
    } catch (error) {
        console.error('Error loading lists:', error);
        showNotification('Failed to load lists', 'error');
    }
}

// Handle Create Task
async function handleCreateTask(event) {
    event.preventDefault();

    const name = document.getElementById('task-name-input').value;
    const description = document.getElementById('task-description-input').value;
    const list_id = document.getElementById('task-list-input').value;
    const priority = document.getElementById('task-priority-input').value;
    const due_date = document.getElementById('task-due-date-input').value;

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                project_id: currentProject,
                list_id,
                name,
                description,
                priority,
                due_date: due_date || null
            })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Task created successfully!', 'success');
            closeModal('create-task-modal');
            document.getElementById('create-task-form').reset();
            viewProject(currentProject);
        } else {
            showNotification(data.error || 'Failed to create task', 'error');
        }
    } catch (error) {
        console.error('Error creating task:', error);
        showNotification('Failed to create task', 'error');
    }
}

// Show Create List Modal (placeholder)
function showCreateListModal() {
    showNotification('Create list feature coming soon!', 'success');
}

// Close Modal
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Show Section
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('hidden');
    });

    // Show selected section
    const section = document.getElementById(`${sectionName}-section`);
    if (section) {
        section.classList.remove('hidden');

        // Load data for specific sections
        if (sectionName === 'dashboard') {
            loadDashboard();
        } else if (sectionName === 'workspaces') {
            loadWorkspaces();
        }
    }
}

// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--success)' : 'var(--error)'};
        color: white;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-xl);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
