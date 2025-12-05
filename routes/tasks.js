const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Get all tasks in a project
router.get('/project/:projectId', verifyToken, async (req, res) => {
    try {
        const { status, assigned_to, priority } = req.query;

        let query = `
            SELECT t.*, 
                   u1.full_name as assigned_to_name,
                   u2.full_name as created_by_name,
                   l.name as list_name,
                   (SELECT COUNT(*) FROM task_comments WHERE task_id = t.id) as comment_count
            FROM tasks t
            LEFT JOIN users u1 ON t.assigned_to = u1.id
            LEFT JOIN users u2 ON t.created_by = u2.id
            LEFT JOIN lists l ON t.list_id = l.id
            WHERE t.project_id = ? AND t.is_archived = 0
        `;
        const params = [req.params.projectId];

        if (status) {
            query += ' AND t.status = ?';
            params.push(status);
        }

        if (assigned_to) {
            query += ' AND t.assigned_to = ?';
            params.push(assigned_to);
        }

        if (priority) {
            query += ' AND t.priority = ?';
            params.push(priority);
        }

        query += ' ORDER BY t.position, t.created_at DESC';

        const [tasks] = await promisePool.query(query, params);

        // Get tags for each task
        for (let task of tasks) {
            const [tags] = await promisePool.query(`
                SELECT tg.* FROM tags tg
                INNER JOIN task_tags tt ON tg.id = tt.tag_id
                WHERE tt.task_id = ?
            `, [task.id]);
            task.tags = tags;
        }

        res.json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

// Get single task
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [tasks] = await promisePool.query(`
            SELECT t.*, 
                   u1.full_name as assigned_to_name,
                   u2.full_name as created_by_name,
                   l.name as list_name,
                   p.name as project_name
            FROM tasks t
            LEFT JOIN users u1 ON t.assigned_to = u1.id
            LEFT JOIN users u2 ON t.created_by = u2.id
            LEFT JOIN lists l ON t.list_id = l.id
            LEFT JOIN projects p ON t.project_id = p.id
            WHERE t.id = ?
        `, [req.params.id]);

        if (tasks.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const task = tasks[0];

        // Get tags
        const [tags] = await promisePool.query(`
            SELECT tg.* FROM tags tg
            INNER JOIN task_tags tt ON tg.id = tt.tag_id
            WHERE tt.task_id = ?
        `, [task.id]);

        // Get comments
        const [comments] = await promisePool.query(`
            SELECT tc.*, u.full_name as user_name, u.avatar_url
            FROM task_comments tc
            LEFT JOIN users u ON tc.user_id = u.id
            WHERE tc.task_id = ?
            ORDER BY tc.created_at DESC
        `, [task.id]);

        // Get attachments
        const [attachments] = await promisePool.query(`
            SELECT ta.*, u.full_name as uploaded_by_name
            FROM task_attachments ta
            LEFT JOIN users u ON ta.user_id = u.id
            WHERE ta.task_id = ?
            ORDER BY ta.created_at DESC
        `, [task.id]);

        res.json({
            ...task,
            tags,
            comments,
            attachments
        });
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ error: 'Failed to fetch task' });
    }
});

// Create task
router.post('/', verifyToken, async (req, res) => {
    try {
        const {
            list_id,
            project_id,
            name,
            description,
            status,
            priority,
            assigned_to,
            due_date,
            start_date,
            time_estimate,
            parent_task_id,
            tags
        } = req.body;

        if (!list_id || !project_id || !name) {
            return res.status(400).json({ error: 'List ID, project ID, and name are required' });
        }

        const [result] = await promisePool.query(
            `INSERT INTO tasks (list_id, project_id, name, description, status, priority, assigned_to, created_by, due_date, start_date, time_estimate, parent_task_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                list_id,
                project_id,
                name,
                description || null,
                status || 'to_do',
                priority || 'normal',
                assigned_to || null,
                req.user.id,
                due_date || null,
                start_date || null,
                time_estimate || null,
                parent_task_id || null
            ]
        );

        const taskId = result.insertId;

        // Add tags if provided
        if (tags && tags.length > 0) {
            for (const tagId of tags) {
                await promisePool.query(
                    'INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)',
                    [taskId, tagId]
                );
            }
        }

        res.status(201).json({
            message: 'Task created successfully',
            taskId
        });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// Update task
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const {
            list_id,
            name,
            description,
            status,
            priority,
            assigned_to,
            due_date,
            start_date,
            time_estimate,
            position,
            is_archived
        } = req.body;

        const [result] = await promisePool.query(
            `UPDATE tasks SET 
                list_id = COALESCE(?, list_id),
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                status = COALESCE(?, status),
                priority = COALESCE(?, priority),
                assigned_to = COALESCE(?, assigned_to),
                due_date = COALESCE(?, due_date),
                start_date = COALESCE(?, start_date),
                time_estimate = COALESCE(?, time_estimate),
                position = COALESCE(?, position),
                is_archived = COALESCE(?, is_archived),
                completed_at = CASE WHEN ? = 'completed' AND status != 'completed' THEN NOW() ELSE completed_at END
            WHERE id = ?`,
            [list_id, name, description, status, priority, assigned_to, due_date, start_date, time_estimate, position, is_archived, status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task updated successfully' });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ error: 'Failed to update task' });
    }
});

// Delete task
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ error: 'Failed to delete task' });
    }
});

// Add comment to task
router.post('/:id/comments', verifyToken, async (req, res) => {
    try {
        const { comment } = req.body;

        if (!comment) {
            return res.status(400).json({ error: 'Comment is required' });
        }

        await promisePool.query(
            'INSERT INTO task_comments (task_id, user_id, comment) VALUES (?, ?, ?)',
            [req.params.id, req.user.id, comment]
        );

        res.status(201).json({ message: 'Comment added successfully' });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ error: 'Failed to add comment' });
    }
});

module.exports = router;
