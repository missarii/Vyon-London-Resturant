// Auth page backend routes with SQLite database + OTP verification
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');
const emailService = require('./email');

// ─── Initialize DB tables ────────────────────────────────────────────────────
const initDB = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'customer',
            phone TEXT,
            address TEXT,
            nationality TEXT,
            nationalId TEXT,
            gender TEXT,
            profilePic TEXT,
            otp TEXT,
            otp_expires INTEGER,
            otp_verified INTEGER DEFAULT 0
        )
    `).run();

    // Add OTP columns if they don't exist yet (migration)
    const cols = db.prepare("PRAGMA table_info(users)").all().map(c => c.name);
    if (!cols.includes('otp')) db.prepare("ALTER TABLE users ADD COLUMN otp TEXT").run();
    if (!cols.includes('otp_expires')) db.prepare("ALTER TABLE users ADD COLUMN otp_expires INTEGER").run();
    if (!cols.includes('otp_verified')) db.prepare("ALTER TABLE users ADD COLUMN otp_verified INTEGER DEFAULT 0").run();

    // Create default admin user if not exists
    const adminExists = db.prepare("SELECT * FROM users WHERE email = 'admin@gmail.com'").get();
    if (!adminExists) {
        db.prepare("DELETE FROM users WHERE email = 'admin'").run();
        db.prepare("INSERT INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)")
            .run('Admin User', 'admin@gmail.com', 'admin123', 'admin');
    }

    // Promo codes table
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
};

initDB();

// ─── Helper: generate OTP ────────────────────────────────────────────────────
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── Login endpoint ──────────────────────────────────────────────────────────
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);

    if (user) {
        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                phone: user.phone,
                address: user.address,
                nationality: user.nationality,
                nationalId: user.nationalId,
                gender: user.gender,
                profilePic: user.profilePic
            }
        });
    } else {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
});

// ─── Send OTP (step 1 of registration) ──────────────────────────────────────
router.post('/send-otp', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please fill in all fields' });
        }

        // Check if user already fully registered
        const existingUser = db.prepare('SELECT * FROM users WHERE email = ? AND otp_verified = 1').get(email);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'An account with this email already exists' });
        }

        const otp = generateOTP();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Upsert pending user (unverified)
        const pendingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (pendingUser) {
            db.prepare('UPDATE users SET name = ?, password = ?, otp = ?, otp_expires = ?, otp_verified = 0 WHERE email = ?')
                .run(name, password, otp, otpExpires, email);
        } else {
            db.prepare('INSERT INTO users (name, email, password, role, otp, otp_expires, otp_verified) VALUES (?, ?, ?, ?, ?, ?, 0)')
                .run(name, email, password, 'customer', otp, otpExpires);
        }

        try {
            await emailService.sendOTPEmail(email, name, otp);
            res.json({ success: true, message: 'OTP sent to your email! Please check your inbox.' });
        } catch (err) {
            console.error('OTP email error:', err.message);
            // Still return success to not block registration — also log OTP for debugging
            console.log(`[DEV OTP for ${email}]: ${otp}`);
            res.json({ success: true, message: 'OTP sent! (Check server console if email fails in dev)' });
        }
    } catch (err) {
        console.error('Global error in /send-otp:', err);
        res.status(500).json({ success: false, message: 'Server error while sending OTP' });
    }
});

// ─── Verify OTP (step 2 of registration) ────────────────────────────────────
router.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (user.otp_verified === 1) {
        return res.json({ success: true, message: 'Already verified', user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    }

    if (!user.otp || user.otp !== otp) {
        return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    if (Date.now() > user.otp_expires) {
        return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    // Mark verified
    db.prepare('UPDATE users SET otp_verified = 1, otp = NULL, otp_expires = NULL WHERE email = ?').run(email);

    res.json({
        success: true,
        message: 'Email verified! Account created successfully.',
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
});

// ─── Legacy register endpoint (kept for compatibility) ───────────────────────
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ? AND otp_verified = 1').get(email);
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const info = db.prepare('INSERT OR REPLACE INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)')
        .run(name, email, password, 'customer');
    res.json({
        success: true,
        message: 'Registration successful',
        user: { id: info.lastInsertRowid, email, name, role: 'customer' }
    });
});

// ─── Get user profile ────────────────────────────────────────────────────────
router.get('/profile/:userId', (req, res) => {
    try {
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.userId);
        if (user) {
            res.json({
                success: true,
                user: { id: user.id, name: user.name, email: user.email, phone: user.phone, address: user.address, nationality: user.nationality, nationalId: user.nationalId, gender: user.gender, profilePic: user.profilePic }
            });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
});

// ─── Update user profile ─────────────────────────────────────────────────────
router.put('/profile/:userId', (req, res) => {
    const { name, phone, address, nationality, nationalId, gender, profilePic } = req.body;
    try {
        db.prepare(`
            UPDATE users SET name=?, phone=?, address=?, nationality=?, nationalId=?, gender=?, profilePic=? WHERE id=?
        `).run(name, phone, address, nationality, nationalId, gender, profilePic, req.params.userId);
        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.userId);
        res.json({ success: true, message: 'Profile updated successfully', user: { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, phone: updatedUser.phone, address: updatedUser.address, nationality: updatedUser.nationality, nationalId: updatedUser.nationalId, gender: updatedUser.gender, profilePic: updatedUser.profilePic } });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
});

// ─── Get current user (session check) ───────────────────────────────────────
router.get('/me', (req, res) => {
    res.json({ authenticated: false, user: null });
});

// ─── Logout ──────────────────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

// ─── GET Users Stats (Admin) ──────────────────────────────────────────────────
router.get('/users-stats', (req, res) => {
    try {
        const stats = db.prepare(`
            SELECT 
                u.id, u.name, u.email, u.role,
                COUNT(o.id) as total_orders
            FROM users u
            LEFT JOIN orders o ON u.email = o.email
            GROUP BY u.id
            ORDER BY u.id DESC
        `).all();
        res.json({ success: true, users: stats });
    } catch (error) {
        console.error('Failed to fetch user stats:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;// update 1767242729
// update 1767330016
// update 1767585635
// update 1767934806
// update 1768201258
// update 1769413528
// update 1770185745
