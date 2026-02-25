// Rider dashboard backend
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');

// ─── GET /api/rider/dashboard/:riderId ───────────────────────────────────────
router.get('/dashboard/:riderId', (req, res) => {
    try {
        const rider = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(req.params.riderId, 'rider');
        if (!rider) return res.status(404).json({ success: false, message: 'Rider not found' });

        const delivered = db.prepare("SELECT COUNT(*) as count FROM orders WHERE rider_id = ? AND status = 'delivered'").get(req.params.riderId);
        const pending = db.prepare("SELECT COUNT(*) as count FROM orders WHERE rider_id = ? AND status IN ('confirmed','preparing','out_for_delivery')").get(req.params.riderId);
        const totalEarnings = db.prepare("SELECT SUM(total) as total FROM orders WHERE rider_id = ? AND status = 'delivered'").get(req.params.riderId);

        res.json({
            success: true,
            stats: {
                totalDeliveries: delivered.count || 0,
                pendingDeliveries: pending.count || 0,
                totalEarnings: totalEarnings.total || 0,
                rating: 4.7 // placeholder
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load dashboard' });
    }
});

// ─── GET /api/rider/requests/:riderId — pending delivery requests (assigned by admin)
router.get('/requests/:riderId', (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT * FROM orders 
            WHERE rider_id = ? AND status IN ('confirmed', 'preparing', 'out_for_delivery')
            ORDER BY created_at DESC
        `).all(req.params.riderId);
        res.json({ success: true, orders: orders.map(o => ({ ...o, items: JSON.parse(o.items || '[]') })) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load requests' });
    }
});

// ─── GET /api/rider/deliveries/:riderId — completed deliveries ────────────────
router.get('/deliveries/:riderId', (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT * FROM orders 
            WHERE rider_id = ? AND status = 'delivered'
            ORDER BY created_at DESC
        `).all(req.params.riderId);
        res.json({ success: true, orders: orders.map(o => ({ ...o, items: JSON.parse(o.items || '[]') })) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load deliveries' });
    }
});

// ─── POST /api/rider/accept/:orderId — rider accepts a delivery ───────────────
router.post('/accept/:orderId', (req, res) => {
    try {
        db.prepare("UPDATE orders SET status = 'out_for_delivery' WHERE id = ?").run(req.params.orderId);
        res.json({ success: true, message: 'Delivery accepted! Now pick up and deliver.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to accept delivery' });
    }
});

// ─── POST /api/rider/complete/:orderId — rider marks delivered ────────────────
router.post('/complete/:orderId', async (req, res) => {
    try {
        const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.orderId);
        db.prepare("UPDATE orders SET status = 'delivered' WHERE id = ?").run(req.params.orderId);

        // Send delivered email
        if (order) {
            const emailService = require('./email');
            emailService.sendOrderDeliveredEmail(order.email, order.customer_name, { id: order.id, total: order.total })
                .catch(err => console.error('Delivered email error:', err.message));
        }

        res.json({ success: true, message: 'Order marked as delivered!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to complete delivery' });
    }
});

// ─── GET /api/rider/salary/:riderId — monthly salary breakdown ────────────────
router.get('/salary/:riderId', (req, res) => {
    try {
        const { month } = req.query; // format: YYYY-MM
        let query = "SELECT * FROM orders WHERE rider_id = ? AND status = 'delivered'";
        const params = [req.params.riderId];

        if (month) {
            query += " AND strftime('%Y-%m', created_at) = ?";
            params.push(month);
        }

        const orders = db.prepare(query + " ORDER BY created_at DESC").all(...params);

        // Group by month
        const monthlyData = {};
        orders.forEach(order => {
            const orderMonth = order.created_at ? order.created_at.substring(0, 7) : 'Unknown';
            if (!monthlyData[orderMonth]) {
                monthlyData[orderMonth] = { month: orderMonth, deliveries: 0, earnings: 0 };
            }
            monthlyData[orderMonth].deliveries++;
            monthlyData[orderMonth].earnings += order.total * 0.08; // 8% delivery commission
        });

        res.json({ success: true, salary: Object.values(monthlyData), orders: orders.map(o => ({ ...o, items: JSON.parse(o.items || '[]') })) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load salary data' });
    }
});

// ─── GET /api/rider/profile/:riderId ─────────────────────────────────────────
router.get('/profile/:riderId', (req, res) => {
    try {
        const user = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(req.params.riderId, 'rider');
        const riderInfo = db.prepare('SELECT * FROM riders WHERE user_id = ?').get(req.params.riderId);
        if (!user) return res.status(404).json({ success: false, message: 'Rider not found' });
        res.json({ success: true, rider: { ...user, ...riderInfo } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load profile' });
    }
});

// ─── GET /api/rider/reviews/:riderId ─────────────────────────────────────────
router.get('/reviews/:riderId', (req, res) => {
    // Placeholder reviews until review system is built
    res.json({
        success: true,
        reviews: [
            { id: 1, customer: 'Sarah K.', rating: 5, comment: 'Very fast delivery! Food arrived hot.', date: new Date().toISOString() },
            { id: 2, customer: 'Michael R.', rating: 4, comment: 'Good delivery, very polite rider.', date: new Date().toISOString() }
        ]
    });
});

module.exports = router;
// update 1767238236
// update 1768882538
// update 1771392602
// update 1771402549
// update 1771919119
// update 1772000158
