const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken, isStaff } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
    try {
        const { category_id, is_available } = req.query;

        let query = `
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE 1=1
        `;
        const params = [];

        if (category_id) {
            query += ' AND p.category_id = ?';
            params.push(category_id);
        }

        if (is_available !== undefined) {
            query += ' AND p.is_available = ?';
            params.push(is_available === 'true' ? 1 : 0);
        }

        query += ' ORDER BY p.created_at DESC';

        const [products] = await promisePool.query(query, params);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const [products] = await promisePool.query(
            'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
            [req.params.id]
        );

        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(products[0]);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Create product (staff only)
router.post('/', verifyToken, isStaff, async (req, res) => {
    try {
        const { category_id, name, description, price, image_url, size, stock_quantity } = req.body;

        if (!name || !price) {
            return res.status(400).json({ error: 'Name and price are required' });
        }

        const [result] = await promisePool.query(
            'INSERT INTO products (category_id, name, description, price, image_url, size, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [category_id || null, name, description || null, price, image_url || null, size || 'medium', stock_quantity || 0]
        );

        res.status(201).json({
            message: 'Product created successfully',
            productId: result.insertId
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update product (staff only)
router.put('/:id', verifyToken, isStaff, async (req, res) => {
    try {
        const { category_id, name, description, price, image_url, size, is_available, stock_quantity } = req.body;

        const [result] = await promisePool.query(
            `UPDATE products SET 
                category_id = COALESCE(?, category_id),
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                price = COALESCE(?, price),
                image_url = COALESCE(?, image_url),
                size = COALESCE(?, size),
                is_available = COALESCE(?, is_available),
                stock_quantity = COALESCE(?, stock_quantity)
            WHERE id = ?`,
            [category_id, name, description, price, image_url, size, is_available, stock_quantity, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete product (staff only)
router.delete('/:id', verifyToken, isStaff, async (req, res) => {
    try {
        const [result] = await promisePool.query('DELETE FROM products WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

module.exports = router;
