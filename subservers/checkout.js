// Checkout backend routes with SQLite database + email notifications
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');
const emailService = require('./email');

// ─── Initialize orders table ─────────────────────────────────────────────────
const initDB = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            customer_name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            city TEXT NOT NULL,
            notes TEXT,
            items TEXT NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            payment_method TEXT DEFAULT 'Cash on Delivery',
            rider_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();

    // Migration: add new columns if missing
    const cols = db.prepare("PRAGMA table_info(orders)").all().map(c => c.name);
    if (!cols.includes('payment_method')) db.prepare("ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'Cash on Delivery'").run();
    if (!cols.includes('rider_id')) db.prepare("ALTER TABLE orders ADD COLUMN rider_id INTEGER").run();
};

initDB();

// ─── Place a new order ───────────────────────────────────────────────────────
router.post('/place', async (req, res) => {
    const { userId, customerName, email, phone, address, city, notes, items, total, paymentMethod, promoCode, discountAmount, deliveryLat, deliveryLng } = req.body;

    if (!customerName || !email || !phone || !address || !city || !items || !total) {
        return res.status(400).json({ success: false, message: 'Please fill in all required fields' });
    }

    try {
        // Handle promo code if provided
        let finalTotal = total;
        if (promoCode) {
            const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ? AND used = 0').get(promoCode);
            if (promo) {
                finalTotal = total - (total * promo.discount_percent / 100);
                db.prepare('UPDATE promo_codes SET used = 1 WHERE code = ?').run(promoCode);
            }
        }

        const info = db.prepare(`
            INSERT INTO orders (user_id, customer_name, email, phone, address, city, notes, items, total, payment_method, delivery_lat, delivery_lng)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            userId || null,
            customerName,
            email,
            phone,
            address,
            city,
            notes || '',
            JSON.stringify(items),
            finalTotal,
            paymentMethod || 'Cash on Delivery',
            deliveryLat || null,
            deliveryLng || null
        );

        const orderId = info.lastInsertRowid;

        // Send order confirmed email (non-blocking)
        emailService.sendOrderConfirmedEmail(email, customerName, {
            id: orderId,
            items: items,
            total: finalTotal,
            address: address,
            city: city,
            paymentMethod: paymentMethod || 'Cash on Delivery'
        }).catch(err => console.error('Order confirm email error:', err.message));

        res.json({
            success: true,
            message: 'Order placed successfully!',
            order: { id: orderId, customerName, total: finalTotal, status: 'pending' }
        });
    } catch (error) {
        console.error('Order error:', error);
        res.status(500).json({ success: false, message: 'Failed to place order. Please try again. Error: ' + error.message });
    }
});

// ─── Update order status (admin) — sends delivered email when status = delivered ─
router.put('/status/:id', async (req, res) => {
    const { status } = req.body;
    try {
        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
        const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);

        // Send delivered email
        if (status === 'delivered' && order) {
            emailService.sendOrderDeliveredEmail(order.email, order.customer_name, {
                id: order.id,
                total: order.total
            }).catch(err => console.error('Delivered email error:', err.message));
        }

        res.json({ success: true, message: 'Order status updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
});

// ─── Get all orders (admin) ──────────────────────────────────────────────────
router.get('/all', (req, res) => {
    try {
        const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
        res.json({ success: true, orders: orders.map(o => ({ ...o, items: JSON.parse(o.items) })) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch orders' });
    }
});

// ─── Get order by ID ─────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (order) {
        order.items = JSON.parse(order.items);
        res.json({ success: true, order });
    } else {
        res.status(404).json({ success: false, message: 'Order not found' });
    }
});

// ─── Get all orders for a user ───────────────────────────────────────────────
router.get('/user/:userId', (req, res) => {
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.params.userId);
    res.json({ success: true, orders: orders.map(o => ({ ...o, items: JSON.parse(o.items) })) });
});

// ─── Assign rider to order ───────────────────────────────────────────────────
router.put('/assign-rider/:orderId', (req, res) => {
    const { riderId } = req.body;
    try {
        db.prepare('UPDATE orders SET rider_id = ? WHERE id = ?').run(riderId, req.params.orderId);
        res.json({ success: true, message: 'Rider assigned successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to assign rider' });
    }
});

module.exports = router;// update 1768801541
// update 1769661043
// update 1770352237
// update 1770357658
// update 1771396249
