const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');
const { verifyToken, isStaff } = require('../middleware/auth');

// Generate unique order number
const generateOrderNumber = () => {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp}-${random}`;
};

// Create new order
router.post('/', async (req, res) => {
    const connection = await promisePool.getConnection();

    try {
        await connection.beginTransaction();

        const { user_id, items, customer_name, customer_phone, customer_email, payment_method, notes } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Order must contain at least one item' });
        }

        // Calculate total amount
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const [products] = await connection.query('SELECT * FROM products WHERE id = ?', [item.product_id]);

            if (products.length === 0) {
                throw new Error(`Product with ID ${item.product_id} not found`);
            }

            const product = products[0];

            if (!product.is_available) {
                throw new Error(`Product ${product.name} is not available`);
            }

            if (product.stock_quantity < item.quantity) {
                throw new Error(`Insufficient stock for ${product.name}`);
            }

            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;

            orderItems.push({
                product_id: product.id,
                product_name: product.name,
                quantity: item.quantity,
                unit_price: product.price,
                subtotal: subtotal,
                customizations: item.customizations || null
            });
        }

        // Create order
        const orderNumber = generateOrderNumber();
        const [orderResult] = await connection.query(
            `INSERT INTO orders (user_id, order_number, total_amount, customer_name, customer_phone, customer_email, payment_method, notes) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id || null, orderNumber, totalAmount, customer_name, customer_phone, customer_email, payment_method || 'cash', notes || null]
        );

        const orderId = orderResult.insertId;

        // Insert order items and update stock
        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, subtotal, customizations) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [orderId, item.product_id, item.product_name, item.quantity, item.unit_price, item.subtotal, item.customizations]
            );

            // Update product stock
            await connection.query(
                'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );

            // Log inventory change
            const [productData] = await connection.query('SELECT stock_quantity FROM products WHERE id = ?', [item.product_id]);
            await connection.query(
                `INSERT INTO inventory_logs (product_id, quantity_change, previous_quantity, new_quantity, change_type, notes) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [item.product_id, -item.quantity, productData[0].stock_quantity + item.quantity, productData[0].stock_quantity, 'sale', `Order ${orderNumber}`]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: 'Order created successfully',
            orderId: orderId,
            orderNumber: orderNumber,
            totalAmount: totalAmount
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating order:', error);
        res.status(500).json({ error: error.message || 'Failed to create order' });
    } finally {
        connection.release();
    }
});

// Get all orders (with filters)
router.get('/', verifyToken, async (req, res) => {
    try {
        const { status, user_id } = req.query;

        let query = 'SELECT * FROM orders WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (user_id) {
            query += ' AND user_id = ?';
            params.push(user_id);
        }

        query += ' ORDER BY created_at DESC';

        const [orders] = await promisePool.query(query, params);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get single order with items
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [orders] = await promisePool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const [items] = await promisePool.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);

        res.json({
            ...orders[0],
            items: items
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Update order status (staff only)
router.patch('/:id/status', verifyToken, isStaff, async (req, res) => {
    try {
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const [result] = await promisePool.query(
            'UPDATE orders SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

module.exports = router;
