const express = require('express');
const path = require('path');
const multer = require('multer');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'Frontend', 'Images', 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'food-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed'), false);
    }
});

// Serve uploaded images
app.use('/Images/uploads', express.static(path.join(__dirname, 'Frontend', 'Images', 'uploads')));
// Serve rider images
app.use('/Images/riders', express.static(path.join(__dirname, 'Frontend', 'Images', 'riders')));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'Frontend')));

// Serve static subservers files with proper MIME type
app.use('/subservers', express.static(path.join(__dirname, 'subservers'), {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.js')) res.setHeader('Content-Type', 'application/javascript');
    }
}));

// ─── Auth routes ─────────────────────────────────────────────────────────────
const authRoutes = require('./subservers/authpage');
app.use('/api/auth', authRoutes);

// ─── Cart routes ──────────────────────────────────────────────────────────────
const cartRoutes = require('./subservers/Cart');
app.use('/api/cart', cartRoutes);

// ─── Checkout routes ──────────────────────────────────────────────────────────
const checkoutRoutes = require('./subservers/checkout');
app.use('/api/checkout', checkoutRoutes);

// ─── Menu routes ──────────────────────────────────────────────────────────────
const menuRoutes = require('./subservers/menu');
app.use('/api/menu', menuRoutes);

// ─── Track/order routes ───────────────────────────────────────────────────────
const trackRoutes = require('./subservers/track');
app.use('/api/track', trackRoutes);

// ─── My order routes ──────────────────────────────────────────────────────────
const myOrderRoutes = require('./subservers/myorder');
app.use('/api/myorders', myOrderRoutes);

// ─── Assistant/AI chat routes ─────────────────────────────────────────────────
const assistantRoutes = require('./subservers/assistant');
app.use('/api/assistant', assistantRoutes);

// ─── Entry/attendance routes ──────────────────────────────────────────────────
const entryRoutes = require('./subservers/entry');
app.use('/api/entry', entryRoutes);

// ─── Games routes ─────────────────────────────────────────────────────────────
const gamesRoutes = require('./subservers/games');
app.use('/api/games', gamesRoutes);

// ─── Careers routes ───────────────────────────────────────────────────────────
const careersRoutes = require('./subservers/careers');
app.use('/api/careers', careersRoutes);

// ─── Rider routes ─────────────────────────────────────────────────────────────
const riderRoutes = require('./subservers/rider');
app.use('/api/rider', riderRoutes);

// ─── Image upload endpoint ────────────────────────────────────────────────────
app.post('/api/upload/image', upload.single('image'), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No image file provided' });
        const imagePath = '/Images/uploads/' + req.file.filename;
        res.json({ success: true, path: imagePath, filename: req.file.filename });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: 'Failed to upload image' });
    }
});

// ─── Page routes ──────────────────────────────────────────────────────────────
app.get('/auth', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'authpage.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'admin.html')));
app.get('/checkout', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'checkout.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'profile.html')));
app.get('/myorder', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'myorder.html')));
app.get('/fullmenu', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'fullmenu.html')));
app.get('/track', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'track.html')));
app.get('/entry', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'entry.html')));
app.get('/games', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'games.html')));
app.get('/careers', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'career.html')));
app.get('/rider', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'rider-dashboard.html')));

// Default route
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'Frontend', 'index.html')));

// Start server
app.listen(PORT, () => {
    console.log(`\n🍽️  Vyon London Server running on http://localhost:${PORT}\n`);
});// update 1767590117
// update 1768103127
// update 1768377624
// update 1769486443
// update 1770782454
// update 1771822849
