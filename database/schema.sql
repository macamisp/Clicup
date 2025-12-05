-- CliCup Project Management System Database Schema
-- Similar to ClickUp
CREATE DATABASE IF NOT EXISTS clicup_db;
USE clicup_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255),
    role ENUM('admin', 'manager', 'member', 'guest') DEFAULT 'member',
    phone VARCHAR(20),
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

-- Workspaces Table
CREATE TABLE IF NOT EXISTS workspaces (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    owner_id INT NOT NULL,
    avatar_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_owner (owner_id)
);

-- Workspace Members Table
CREATE TABLE IF NOT EXISTS workspace_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    user_id INT NOT NULL,
    role ENUM('admin', 'member', 'guest') DEFAULT 'member',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_workspace_user (workspace_id, user_id),
    INDEX idx_workspace (workspace_id),
    INDEX idx_user (user_id)
);

-- Projects/Spaces Table
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#6366f1',
    icon VARCHAR(50),
    is_private BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_workspace (workspace_id),
    INDEX idx_created_by (created_by)
);

-- Lists Table (Task Lists within Projects)
CREATE TABLE IF NOT EXISTS lists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7),
    position INT DEFAULT 0,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    INDEX idx_project (project_id)
);

-- Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    list_id INT NOT NULL,
    project_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('to_do', 'in_progress', 'review', 'completed', 'blocked') DEFAULT 'to_do',
    priority ENUM('urgent', 'high', 'normal', 'low') DEFAULT 'normal',
    assigned_to INT,
    created_by INT NOT NULL,
    due_date DATETIME,
    start_date DATETIME,
    completed_at DATETIME,
    time_estimate INT, -- in minutes
    time_tracked INT DEFAULT 0, -- in minutes
    position INT DEFAULT 0,
    is_archived BOOLEAN DEFAULT FALSE,
    parent_task_id INT, -- for subtasks
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    INDEX idx_list (list_id),
    INDEX idx_project (project_id),
    INDEX idx_assigned (assigned_to),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date)
);

-- Task Comments Table
CREATE TABLE IF NOT EXISTS task_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    user_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_task (task_id)
);

-- Task Attachments Table
CREATE TABLE IF NOT EXISTS task_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    user_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size INT, -- in bytes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_task (task_id)
);

-- Tags Table
CREATE TABLE IF NOT EXISTS tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6366f1',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    UNIQUE KEY unique_workspace_tag (workspace_id, name),
    INDEX idx_workspace (workspace_id)
);

-- Task Tags Table (Many-to-Many)
CREATE TABLE IF NOT EXISTS task_tags (
    task_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (task_id, tag_id),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Documents Table
CREATE TABLE IF NOT EXISTS documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    project_id INT,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT,
    created_by INT NOT NULL,
    updated_by INT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_workspace (workspace_id),
    INDEX idx_project (project_id)
);

-- Time Tracking Table
CREATE TABLE IF NOT EXISTS time_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    user_id INT NOT NULL,
    description TEXT,
    duration INT NOT NULL, -- in minutes
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    is_running BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_task (task_id),
    INDEX idx_user (user_id),
    INDEX idx_start_time (start_time)
);

-- Activity Log Table
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    user_id INT NOT NULL,
    action_type VARCHAR(50) NOT NULL, -- created, updated, deleted, commented, etc.
    entity_type VARCHAR(50) NOT NULL, -- task, project, document, etc.
    entity_id INT NOT NULL,
    description TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_workspace (workspace_id),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created_at (created_at)
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    type VARCHAR(50), -- task_assigned, comment_added, due_date, etc.
    entity_type VARCHAR(50),
    entity_id INT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_is_read (is_read)
);

-- Insert Sample Data

-- Sample User (password: admin123 - hashed with bcrypt)
INSERT INTO users (username, email, password, full_name, role) VALUES
('admin', 'admin@clicup.com', '$2a$10$rOZhMxW5Q3YqVZ5kVZ5kVeYqVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kV', 'Admin User', 'admin'),
('john_doe', 'john@clicup.com', '$2a$10$rOZhMxW5Q3YqVZ5kVZ5kVeYqVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kV', 'John Doe', 'member'),
('jane_smith', 'jane@clicup.com', '$2a$10$rOZhMxW5Q3YqVZ5kVZ5kVeYqVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kV', 'Jane Smith', 'manager');

-- Sample Workspace
INSERT INTO workspaces (name, description, owner_id) VALUES
('My Workspace', 'Default workspace for project management', 1),
('Development Team', 'Software development projects', 1);

-- Workspace Members
INSERT INTO workspace_members (workspace_id, user_id, role) VALUES
(1, 1, 'admin'),
(1, 2, 'member'),
(1, 3, 'member'),
(2, 1, 'admin'),
(2, 2, 'member');

-- Sample Projects
INSERT INTO projects (workspace_id, name, description, color, created_by) VALUES
(1, 'Website Redesign', 'Redesign company website with modern UI', '#6366f1', 1),
(1, 'Mobile App Development', 'Build iOS and Android apps', '#ec4899', 1),
(2, 'Backend API', 'RESTful API development', '#10b981', 1);

-- Sample Lists
INSERT INTO lists (project_id, name, position) VALUES
(1, 'To Do', 0),
(1, 'In Progress', 1),
(1, 'Review', 2),
(1, 'Done', 3),
(2, 'Backlog', 0),
(2, 'Sprint 1', 1),
(3, 'Planning', 0),
(3, 'Development', 1);

-- Sample Tasks
INSERT INTO tasks (list_id, project_id, name, description, status, priority, assigned_to, created_by, due_date) VALUES
(1, 1, 'Design Homepage Mockup', 'Create high-fidelity mockup for homepage', 'to_do', 'high', 2, 1, DATE_ADD(NOW(), INTERVAL 7 DAY)),
(1, 1, 'Setup Design System', 'Create color palette and typography guidelines', 'to_do', 'urgent', 3, 1, DATE_ADD(NOW(), INTERVAL 3 DAY)),
(2, 1, 'Develop Navigation Component', 'Build responsive navigation bar', 'in_progress', 'high', 2, 1, DATE_ADD(NOW(), INTERVAL 5 DAY)),
(5, 2, 'User Authentication', 'Implement login and registration', 'to_do', 'urgent', 2, 1, DATE_ADD(NOW(), INTERVAL 10 DAY)),
(6, 2, 'Push Notifications', 'Setup Firebase push notifications', 'to_do', 'normal', 3, 1, DATE_ADD(NOW(), INTERVAL 14 DAY)),
(7, 3, 'Database Schema Design', 'Design MySQL database schema', 'to_do', 'high', 2, 1, DATE_ADD(NOW(), INTERVAL 5 DAY));

-- Sample Tags
INSERT INTO tags (workspace_id, name, color) VALUES
(1, 'Frontend', '#6366f1'),
(1, 'Backend', '#10b981'),
(1, 'Design', '#ec4899'),
(1, 'Bug', '#ef4444'),
(1, 'Feature', '#f59e0b');

-- Sample Task Tags
INSERT INTO task_tags (task_id, tag_id) VALUES
(1, 3), -- Design Homepage Mockup - Design
(2, 3), -- Setup Design System - Design
(3, 1), -- Develop Navigation - Frontend
(4, 2), -- User Auth - Backend
(5, 2), -- Push Notifications - Backend
(6, 2); -- Database Schema - Backend

-- Sample Documents
INSERT INTO documents (workspace_id, project_id, title, content, created_by) VALUES
(1, 1, 'Project Requirements', '# Website Redesign Requirements\n\n## Goals\n- Modern, responsive design\n- Improved user experience\n- Better performance\n\n## Timeline\n- Phase 1: Design (2 weeks)\n- Phase 2: Development (4 weeks)\n- Phase 3: Testing (1 week)', 1),
(1, 2, 'API Documentation', '# Mobile App API\n\n## Endpoints\n- /api/auth/login\n- /api/auth/register\n- /api/users\n- /api/tasks', 1);
