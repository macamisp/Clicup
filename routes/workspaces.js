const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Get all workspaces for current user
router.get('/', verifyToken, async (req, res) => {
    try {
        const [workspaces] = await promisePool.query(`
            SELECT w.*, u.full_name as owner_name,
                   (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) as member_count,
                   (SELECT COUNT(*) FROM projects WHERE workspace_id = w.id) as project_count
            FROM workspaces w
            LEFT JOIN users u ON w.owner_id = u.id
            INNER JOIN workspace_members wm ON w.id = wm.workspace_id
            WHERE wm.user_id = ? AND w.is_active = 1
            ORDER BY w.created_at DESC
        `, [req.user.id]);

        res.json(workspaces);
    } catch (error) {
        console.error('Error fetching workspaces:', error);
        res.status(500).json({ error: 'Failed to fetch workspaces' });
    }
});

// Get single workspace
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [workspaces] = await promisePool.query(`
            SELECT w.*, u.full_name as owner_name
            FROM workspaces w
            LEFT JOIN users u ON w.owner_id = u.id
            INNER JOIN workspace_members wm ON w.id = wm.workspace_id
            WHERE w.id = ? AND wm.user_id = ?
        `, [req.params.id, req.user.id]);

        if (workspaces.length === 0) {
            return res.status(404).json({ error: 'Workspace not found' });
        }

        // Get members
        const [members] = await promisePool.query(`
            SELECT u.id, u.username, u.full_name, u.email, u.avatar_url, wm.role
            FROM workspace_members wm
            INNER JOIN users u ON wm.user_id = u.id
            WHERE wm.workspace_id = ?
        `, [req.params.id]);

        res.json({
            ...workspaces[0],
            members
        });
    } catch (error) {
        console.error('Error fetching workspace:', error);
        res.status(500).json({ error: 'Failed to fetch workspace' });
    }
});

// Create workspace
router.post('/', verifyToken, async (req, res) => {
    const connection = await promisePool.getConnection();

    try {
        await connection.beginTransaction();

        const { name, description, avatar_url } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Workspace name is required' });
        }

        // Create workspace
        const [result] = await connection.query(
            'INSERT INTO workspaces (name, description, owner_id, avatar_url) VALUES (?, ?, ?, ?)',
            [name, description || null, req.user.id, avatar_url || null]
        );

        const workspaceId = result.insertId;

        // Add creator as admin member
        await connection.query(
            'INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, ?)',
            [workspaceId, req.user.id, 'admin']
        );

        await connection.commit();

        res.status(201).json({
            message: 'Workspace created successfully',
            workspaceId
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating workspace:', error);
        res.status(500).json({ error: 'Failed to create workspace' });
    } finally {
        connection.release();
    }
});

// Update workspace
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { name, description, avatar_url } = req.body;

        // Check if user is workspace admin
        const [members] = await promisePool.query(
            'SELECT role FROM workspace_members WHERE workspace_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (members.length === 0 || members[0].role !== 'admin') {
            return res.status(403).json({ error: 'Only workspace admins can update workspace' });
        }

        const [result] = await promisePool.query(
            `UPDATE workspaces SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                avatar_url = COALESCE(?, avatar_url)
            WHERE id = ?`,
            [name, description, avatar_url, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Workspace not found' });
        }

        res.json({ message: 'Workspace updated successfully' });
    } catch (error) {
        console.error('Error updating workspace:', error);
        res.status(500).json({ error: 'Failed to update workspace' });
    }
});

// Add member to workspace
router.post('/:id/members', verifyToken, async (req, res) => {
    try {
        const { user_id, role } = req.body;

        // Check if requester is workspace admin
        const [members] = await promisePool.query(
            'SELECT role FROM workspace_members WHERE workspace_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (members.length === 0 || members[0].role !== 'admin') {
            return res.status(403).json({ error: 'Only workspace admins can add members' });
        }

        // Add member
        await promisePool.query(
            'INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, ?)',
            [req.params.id, user_id, role || 'member']
        );

        res.status(201).json({ message: 'Member added successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'User is already a member' });
        }
        console.error('Error adding member:', error);
        res.status(500).json({ error: 'Failed to add member' });
    }
});

// Remove member from workspace
router.delete('/:id/members/:userId', verifyToken, async (req, res) => {
    try {
        // Check if requester is workspace admin
        const [members] = await promisePool.query(
            'SELECT role FROM workspace_members WHERE workspace_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (members.length === 0 || members[0].role !== 'admin') {
            return res.status(403).json({ error: 'Only workspace admins can remove members' });
        }

        await promisePool.query(
            'DELETE FROM workspace_members WHERE workspace_id = ? AND user_id = ?',
            [req.params.id, req.params.userId]
        );

        res.json({ message: 'Member removed successfully' });
    } catch (error) {
        console.error('Error removing member:', error);
        res.status(500).json({ error: 'Failed to remove member' });
    }
});

module.exports = router;
