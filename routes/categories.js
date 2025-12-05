const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken, isStaff } = require('../middleware/auth');

// Get all categories
router.get('/', async (req, res) => {
    try {
        const [categories] = await promisePool.query(
            'SELECT * FROM categories WHERE is_active = 1 ORDER BY name'
        );
        res.json(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// Get single category
router.get('/:id', async (req, res) => {
    try {
        const [categories] = await promisePool.query(
            'SELECT * FROM categories WHERE id = ?',
            [req.params.id]
        );

        if (categories.length === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json(categories[0]);
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
});

// Create category (staff only)
router.post('/', verifyToken, isStaff, async (req, res) => {
    try {
        const { name, description, image_url } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Category name is required' });
        }

        const [result] = await promisePool.query(
            'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
            [name, description || null, image_url || null]
        );

        res.status(201).json({
            message: 'Category created successfully',
            categoryId: result.insertId
        });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
});

// Update category (staff only)
router.put('/:id', verifyToken, isStaff, async (req, res) => {
    try {
        const { name, description, image_url, is_active } = req.body;

        const [result] = await promisePool.query(
            `UPDATE categories SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                image_url = COALESCE(?, image_url),
                is_active = COALESCE(?, is_active)
            WHERE id = ?`,
            [name, description, image_url, is_active, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ message: 'Category updated successfully' });
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ error: 'Failed to update category' });
    }
});

// Delete category (staff only)
router.delete('/:id', verifyToken, isStaff, async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
});

module.exports = router;
