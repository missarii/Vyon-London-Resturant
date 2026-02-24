// Games backend — promo code generation and validation
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');
const emailService = require('./email');

// Ensure promo_codes table exists
db.prepare(`
    CREATE TABLE IF NOT EXISTS promo_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        discount_percent REAL DEFAULT 5,
        user_id INTEGER,
        used INTEGER DEFAULT 0,
        expires_at INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

// Generate unique promo code
function generatePromoCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'VYON-';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    code += '-5PCT';
    return code;
}

// POST /api/games/generate-promo — called when player wins
router.post('/generate-promo', async (req, res) => {
    const { userId, userEmail, userName } = req.body;

    // Generate unique code
    let code;
    let attempts = 0;
    do {
        code = generatePromoCode();
        attempts++;
    } while (db.prepare('SELECT id FROM promo_codes WHERE code = ?').get(code) && attempts < 20);

    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

    db.prepare('INSERT INTO promo_codes (code, discount_percent, user_id, expires_at) VALUES (?, 5, ?, ?)')
        .run(code, userId || null, expiresAt);

    // Send promo win email if user details provided
    if (userEmail && userName) {
        emailService.sendPromoWinEmail(userEmail, userName, code)
            .catch(err => console.error('Promo email error:', err.message));
    }

    res.json({ success: true, code, discountPercent: 5, expiresIn: '7 days' });
});

// GET /api/games/validate-promo/:code
router.get('/validate-promo/:code', (req, res) => {
    const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ?').get(req.params.code);
    if (!promo) return res.json({ valid: false, message: 'Invalid promo code' });
    if (promo.used) return res.json({ valid: false, message: 'This promo code has already been used' });
    if (promo.expires_at && Date.now() > promo.expires_at) return res.json({ valid: false, message: 'This promo code has expired' });
    res.json({ valid: true, discountPercent: promo.discount_percent, message: `${promo.discount_percent}% discount applied!` });
});

// POST /api/games/use-promo — mark promo as used
router.post('/use-promo', (req, res) => {
    const { code } = req.body;
    const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ? AND used = 0').get(code);
    if (!promo) return res.json({ success: false, message: 'Invalid or already used promo code' });
    db.prepare('UPDATE promo_codes SET used = 1 WHERE code = ?').run(code);
    res.json({ success: true, message: 'Promo code applied' });
});

module.exports = router;
// update 1767685520
// update 1769497214
// update 1769673645
// update 1770360339
// update 1770436849
// update 1770791455
// update 1771911921
