// My Orders API routes
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');

// Get all orders (for admin or user)
// GET /api/myorders - Get orders for current user (by email/phone if not logged in)
router.get('/', (req, res) => {
    const { userId, email, phone } = req.query;
    
    let orders = [];
    
    if (userId) {
        orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
    } else if (email) {
        orders = db.prepare('SELECT * FROM orders WHERE email = ? ORDER BY created_at DESC').all(email);
    } else if (phone) {
        orders = db.prepare('SELECT * FROM orders WHERE phone = ? ORDER BY created_at DESC').all(phone);
    }
    
    // Parse items JSON for each order
    orders = orders.map(order => ({
        ...order,
        items: order.items ? JSON.parse(order.items) : []
    }));
    
    res.json({ success: true, orders });
});

module.exports = router;// update 1769834740
// update 1769917513
// update 1770181254
// update 1771318836
