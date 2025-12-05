const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Get all lists in a project
router.get('/project/:projectId', verifyToken, async (req, res) => {
    try {
        const [lists] = await promisePool.query(`
            SELECT l.*,
                   (SELECT COUNT(*) FROM tasks WHERE list_id = l.id AND is_archived = 0) as task_count
            FROM lists l
            WHERE l.project_id = ? AND l.is_archived = 0
            ORDER BY l.position
        `, [req.params.projectId]);

        res.json(lists);
    } catch (error) {
        console.error('Error fetching lists:', error);
        res.status(500).json({ error: 'Failed to fetch lists' });
    }
});

// Create list
router.post('/', verifyToken, async (req, res) => {
    try {
        const { project_id, name, description, color, position } = req.body;

        if (!project_id || !name) {
            return res.status(400).json({ error: 'Project ID and name are required' });
        }

        const [result] = await promisePool.query(
            'INSERT INTO lists (project_id, name, description, color, position) VALUES (?, ?, ?, ?, ?)',
            [project_id, name, description || null, color || null, position || 0]
        );

        res.status(201).json({
            message: 'List created successfully',
            listId: result.insertId
        });
    } catch (error) {
        console.error('Error creating list:', error);
        res.status(500).json({ error: 'Failed to create list' });
    }
});

// Update list
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { name, description, color, position, is_archived } = req.body;

        const [result] = await promisePool.query(
            `UPDATE lists SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                color = COALESCE(?, color),
                position = COALESCE(?, position),
                is_archived = COALESCE(?, is_archived)
            WHERE id = ?`,
            [name, description, color, position, is_archived, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'List not found' });
        }

        res.json({ message: 'List updated successfully' });
    } catch (error) {
        console.error('Error updating list:', error);
        res.status(500).json({ error: 'Failed to update list' });
    }
});

// Delete list
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM lists WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'List not found' });
        }

        res.json({ message: 'List deleted successfully' });
    } catch (error) {
        console.error('Error deleting list:', error);
        res.status(500).json({ error: 'Failed to delete list' });
    }
});

module.exports = router;
