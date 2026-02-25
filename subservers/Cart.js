// Cart backend routes with SQLite database - stores cart per user
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');

// Initialize cart table if not exists
const initDB = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS user_cart (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            item_name TEXT NOT NULL,
            item_price REAL NOT NULL,
            quantity INTEGER DEFAULT 1,
            added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            selected INTEGER DEFAULT 1,
            UNIQUE(user_id, item_name)
        )
    `).run();
};

initDB();

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
    const userId = req.params.userId || (req.body && req.body.userId);
    if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required. Please login to use cart functionality.' });
    }
    next();
};

// Get user's cart
router.get('/:userId', requireAuth, (req, res) => {
    try {
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(req.params.userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        res.json({ success: true, items, total, selectedItems, selectedTotal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load cart' });
    }
});

// Add item to cart
router.post('/add', requireAuth, (req, res) => {
    const { userId, name, price } = req.body;
    
    if (!userId || !name || !price) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        // Check if item already exists in user's cart
        const existing = db.prepare('SELECT * FROM user_cart WHERE user_id = ? AND item_name = ?').get(userId, name);
        
        if (existing) {
            db.prepare('UPDATE user_cart SET quantity = quantity + 1 WHERE user_id = ? AND item_name = ?').run(userId, name);
        } else {
            db.prepare('INSERT INTO user_cart (user_id, item_name, item_price, quantity, selected) VALUES (?, ?, ?, 1, 1)').run(userId, name, price);
        }
        
        // Return updated cart
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, message: 'Item added to cart', items, total, selectedItems, selectedTotal });
    } catch (error) {
        console.error('Cart add error:', error);
        res.status(500).json({ success: false, message: 'Failed to add item' });
    }
});

// Update item quantity
router.post('/update', requireAuth, (req, res) => {
    const { userId, name, quantity } = req.body;
    
    if (!userId || !name || quantity === undefined) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        if (quantity <= 0) {
            db.prepare('DELETE FROM user_cart WHERE user_id = ? AND item_name = ?').run(userId, name);
        } else {
            db.prepare('UPDATE user_cart SET quantity = ? WHERE user_id = ? AND item_name = ?').run(quantity, userId, name);
        }
        
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, items, total, selectedItems, selectedTotal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update cart' });
    }
});

// Toggle item selection (for checkout)
router.post('/select', requireAuth, (req, res) => {
    const { userId, name, selected } = req.body;
    
    if (!userId || !name === undefined || selected === undefined) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        db.prepare('UPDATE user_cart SET selected = ? WHERE user_id = ? AND item_name = ?').run(selected ? 1 : 0, userId, name);
        
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, items, total, selectedItems, selectedTotal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update selection' });
    }
});

// Select all items
router.post('/select-all', requireAuth, (req, res) => {
    const { userId, selected } = req.body;
    
    if (!userId) {
        return res.status(400).json({ success: false, message: 'User ID required' });
    }

    try {
        db.prepare('UPDATE user_cart SET selected = ? WHERE user_id = ?').run(selected ? 1 : 0, userId);
        
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, items, total, selectedItems, selectedTotal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update selection' });
    }
});

// Remove item from cart
router.post('/remove', requireAuth, (req, res) => {
    const { userId, name } = req.body;
    
    if (!userId || !name) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        db.prepare('DELETE FROM user_cart WHERE user_id = ? AND item_name = ?').run(userId, name);
        
        const items = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = items.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        const selectedItems = items.filter(item => item.selected === 1);
        const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, items, total, selectedItems, selectedTotal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to remove item' });
    }
});

// Clear user's cart
router.post('/clear', requireAuth, (req, res) => {
    const { userId } = req.body;
    
    if (!userId) {
        return res.status(400).json({ success: false, message: 'User ID required' });
    }

    try {
        db.prepare('DELETE FROM user_cart WHERE user_id = ?').run(userId);
        res.json({ success: true, message: 'Cart cleared', items: [], total: 0, selectedItems: [], selectedTotal: 0 });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to clear cart' });
    }
});

// Sync cart from localStorage to database
router.post('/sync', requireAuth, (req, res) => {
    const { userId, items } = req.body;
    
    if (!userId || !items) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        // Clear existing cart
        db.prepare('DELETE FROM user_cart WHERE user_id = ?').run(userId);
        
        // Add items from localStorage
        const insert = db.prepare('INSERT INTO user_cart (user_id, item_name, item_price, quantity, selected) VALUES (?, ?, ?, ?, 1)');
        items.forEach(item => {
            insert.run(userId, item.name, item.price, item.quantity || 1);
        });
        
        const syncedItems = db.prepare('SELECT * FROM user_cart WHERE user_id = ? ORDER BY added_at DESC').all(userId);
        const total = syncedItems.reduce((sum, item) => sum + (item.item_price * item.quantity), 0);
        
        res.json({ success: true, message: 'Cart synced', items: syncedItems, total });
    } catch (error) {
        console.error('Cart sync error:', error);
        res.status(500).json({ success: false, message: 'Failed to sync cart' });
    }
});

module.exports = router;// update 1767248116
// update 1768022103
// update 1768284958
// update 1768292122
// update 1768448719
// update 1769148058
// update 1769490909
// update 1771991113
