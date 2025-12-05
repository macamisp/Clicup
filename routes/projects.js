const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Get all projects in a workspace
router.get('/workspace/:workspaceId', verifyToken, async (req, res) => {
    try {
        const [projects] = await promisePool.query(`
            SELECT p.*, u.full_name as created_by_name,
                   (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND is_archived = 0) as task_count,
                   (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'completed') as completed_tasks
            FROM projects p
            LEFT JOIN users u ON p.created_by = u.id
            WHERE p.workspace_id = ? AND p.is_archived = 0
            ORDER BY p.created_at DESC
        `, [req.params.workspaceId]);

        res.json(projects);
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

// Get single project
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [projects] = await promisePool.query(`
            SELECT p.*, u.full_name as created_by_name
            FROM projects p
            LEFT JOIN users u ON p.created_by = u.id
            WHERE p.id = ?
        `, [req.params.id]);

        if (projects.length === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }

        // Get lists for this project
        const [lists] = await promisePool.query(`
            SELECT * FROM lists WHERE project_id = ? AND is_archived = 0 ORDER BY position
        `, [req.params.id]);

        res.json({
            ...projects[0],
            lists
        });
    } catch (error) {
        console.error('Error fetching project:', error);
        res.status(500).json({ error: 'Failed to fetch project' });
    }
});

// Create project
router.post('/', verifyToken, async (req, res) => {
    try {
        const { workspace_id, name, description, color, icon, is_private } = req.body;

        if (!workspace_id || !name) {
            return res.status(400).json({ error: 'Workspace ID and name are required' });
        }

        // Verify user is member of workspace
        const [members] = await promisePool.query(
            'SELECT id FROM workspace_members WHERE workspace_id = ? AND user_id = ?',
            [workspace_id, req.user.id]
        );

        if (members.length === 0) {
            return res.status(403).json({ error: 'You are not a member of this workspace' });
        }

        const [result] = await promisePool.query(
            'INSERT INTO projects (workspace_id, name, description, color, icon, is_private, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [workspace_id, name, description || null, color || '#6366f1', icon || null, is_private || false, req.user.id]
        );

        res.status(201).json({
            message: 'Project created successfully',
            projectId: result.insertId
        });
    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).json({ error: 'Failed to create project' });
    }
});

// Update project
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { name, description, color, icon, is_private, is_archived } = req.body;

        const [result] = await promisePool.query(
            `UPDATE projects SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                color = COALESCE(?, color),
                icon = COALESCE(?, icon),
                is_private = COALESCE(?, is_private),
                is_archived = COALESCE(?, is_archived)
            WHERE id = ?`,
            [name, description, color, icon, is_private, is_archived, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ message: 'Project updated successfully' });
    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).json({ error: 'Failed to update project' });
    }
});

// Delete project
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM projects WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Error deleting project:', error);
        res.status(500).json({ error: 'Failed to delete project' });
    }
});

module.exports = router;
