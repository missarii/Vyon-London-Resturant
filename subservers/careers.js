// Careers backend — rider application management
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('better-sqlite3')('./database.sqlite');
const emailService = require('./email');

// ─── Multer setup for rider documents ────────────────────────────────────────
const careerStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, '..', 'Frontend', 'Images', 'riders');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const careerUpload = multer({
    storage: careerStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'police_report') {
            if (file.mimetype === 'application/pdf') cb(null, true);
            else cb(new Error('Police report must be PDF'), false);
        } else {
            if (file.mimetype.startsWith('image/')) cb(null, true);
            else cb(new Error('Photos must be images'), false);
        }
    }
});

// ─── Initialize DB ───────────────────────────────────────────────────────────
db.prepare(`
    CREATE TABLE IF NOT EXISTS riders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        vehicle_type TEXT NOT NULL,
        national_id TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        available_times TEXT,
        vehicle_insurance_id TEXT,
        police_report_path TEXT,
        photo_paths TEXT,
        status TEXT DEFAULT 'pending',
        temp_password TEXT,
        user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();

// ─── POST /api/careers/apply ─────────────────────────────────────────────────
router.post('/apply', careerUpload.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'police_report', maxCount: 1 }
]), (req, res) => {
    try {
        const { name, email, phone, vehicle_type, national_id, age, gender, available_times, vehicle_insurance_id } = req.body;

        if (!name || !email || !phone || !vehicle_type || !national_id) {
            return res.status(400).json({ success: false, message: 'Please fill in all required fields' });
        }

        // Check if already applied
        const existing = db.prepare('SELECT * FROM riders WHERE email = ?').get(email);
        if (existing) {
            return res.status(400).json({ success: false, message: 'An application with this email already exists' });
        }

        // Check at least 1 photo
        if (!req.files || !req.files['photos'] || req.files['photos'].length === 0) {
            return res.status(400).json({ success: false, message: 'At least one photo is required' });
        }

        const photoPaths = req.files['photos'].map(f => '/Images/riders/' + f.filename);
        const policeReportPath = req.files['police_report'] ? '/Images/riders/' + req.files['police_report'][0].filename : null;

        db.prepare(`
            INSERT INTO riders (name, email, phone, vehicle_type, national_id, age, gender, available_times, vehicle_insurance_id, police_report_path, photo_paths, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `).run(
            name, email, phone, vehicle_type,
            national_id, age || null, gender || null,
            JSON.stringify(Array.isArray(available_times) ? available_times : [available_times]),
            vehicle_insurance_id || null,
            policeReportPath,
            JSON.stringify(photoPaths)
        );

        res.json({ success: true, message: 'Application submitted successfully! We will review and contact you soon.' });
    } catch (error) {
        console.error('Career apply error:', error);
        res.status(500).json({ success: false, message: 'Failed to submit application. Please try again.' });
    }
});

// ─── GET /api/careers/applications (admin) ───────────────────────────────────
router.get('/applications', (req, res) => {
    const riders = db.prepare('SELECT * FROM riders ORDER BY created_at DESC').all();
    res.json({
        success: true,
        riders: riders.map(r => ({
            ...r,
            photo_paths: JSON.parse(r.photo_paths || '[]'),
            available_times: JSON.parse(r.available_times || '[]')
        }))
    });
});

// ─── GET /api/careers/application/:id (single) ──────────────────────────────
router.get('/application/:id', (req, res) => {
    const rider = db.prepare('SELECT * FROM riders WHERE id = ?').get(req.params.id);
    if (!rider) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({
        success: true,
        rider: {
            ...rider,
            photo_paths: JSON.parse(rider.photo_paths || '[]'),
            available_times: JSON.parse(rider.available_times || '[]')
        }
    });
});

// ─── PUT /api/careers/approve/:id (admin) ────────────────────────────────────
router.put('/approve/:id', async (req, res) => {
    const rider = db.prepare('SELECT * FROM riders WHERE id = ?').get(req.params.id);
    if (!rider) return res.status(404).json({ success: false, message: 'Rider not found' });
    if (rider.status === 'approved') return res.json({ success: false, message: 'Rider is already approved' });

    // Generate temporary password
    const tempPassword = 'VL-' + Math.random().toString(36).substring(2, 8).toUpperCase() + Math.floor(10 + Math.random() * 90);

    // Create user account for rider
    let userId = null;
    try {
        const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(rider.email);
        if (existingUser) {
            db.prepare('UPDATE users SET password = ?, role = ? WHERE email = ?')
                .run(tempPassword, 'rider', rider.email);
            userId = existingUser.id;
        } else {
            const info = db.prepare('INSERT INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)')
                .run(rider.name, rider.email, tempPassword, 'rider');
            userId = info.lastInsertRowid;
        }
    } catch (err) {
        console.error('User creation error:', err.message);
    }

    // Update rider record
    db.prepare('UPDATE riders SET status = ?, temp_password = ?, user_id = ? WHERE id = ?')
        .run('approved', tempPassword, userId, req.params.id);

    // Send approval email
    try {
        await emailService.sendRiderApprovalEmail(rider.email, rider.name, tempPassword);
    } catch (err) {
        console.error('Rider approval email error:', err.message);
        console.log(`[DEV] Rider ${rider.email} temp password: ${tempPassword}`);
    }

    res.json({ success: true, message: 'Rider approved and credentials sent via email', tempPassword });
});

// ─── PUT /api/careers/reject/:id (admin) ─────────────────────────────────────
router.put('/reject/:id', async (req, res) => {
    const rider = db.prepare('SELECT * FROM riders WHERE id = ?').get(req.params.id);
    if (!rider) return res.status(404).json({ success: false, message: 'Rider not found' });

    db.prepare('UPDATE riders SET status = ? WHERE id = ?').run('rejected', req.params.id);

    try {
        await emailService.sendRiderRejectionEmail(rider.email, rider.name);
    } catch (err) {
        console.error('Rider rejection email error:', err.message);
    }

    res.json({ success: true, message: 'Rider application rejected' });
});

// ─── DELETE /api/careers/:id (admin) ─────────────────────────────────────────
router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM riders WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Application deleted' });
});

module.exports = router;
// update 1768204824
// update 1768456803
// update 1769058950
// update 1769681749
// update 1770175854
// update 1770628542
