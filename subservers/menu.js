const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('better-sqlite3')('./database.sqlite');

// Setup multer for food images
const foodStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, '..', 'Frontend', 'Images', 'foods');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'food-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: foodStorage });

const initDB = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            restaurant TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            rating REAL DEFAULT 4.5,
            reviewCount INTEGER DEFAULT 0,
            image TEXT DEFAULT '',
            description TEXT DEFAULT '',
            tags TEXT DEFAULT '[]',
            dietary TEXT DEFAULT '[]',
            popular INTEGER DEFAULT 0,
            active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();

    // Add images column if it doesn't exist
    try {
        db.prepare(`ALTER TABLE menu_items ADD COLUMN images TEXT DEFAULT '[]'`).run();
    } catch (e) {
        // Column already exists
    }

    // Add cover_image column if it doesn't exist
    try {
        db.prepare(`ALTER TABLE menu_items ADD COLUMN cover_image TEXT DEFAULT ''`).run();
    } catch (e) {
        // Column already exists
    }

    // Seed with sample items if table is empty
    const count = db.prepare('SELECT COUNT(*) as cnt FROM menu_items').get();
    if (count.cnt === 0) {
        const sampleItems = [
            { name: 'Pasta Alla Boscaiola', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2950, rating: 4.8, reviewCount: 124, image: './Images/pasta.jpg', images: '["../Images/pasta.jpg"]', cover_image: './Images/pasta.jpg', description: 'Creamy mushroom sauce with fresh herbs', tags: '["popular"]', dietary: '[]', popular: 1 },
            { name: 'Classic Caprese Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 1850, rating: 5.0, reviewCount: 89, image: './Images/caprese-salad.jpg', images: '["../Images/caprese-salad.jpg"]', cover_image: './Images/caprese-salad.jpg', description: 'Fresh buffalo mozzarella with heirloom tomatoes', tags: '["fresh","vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Chicken Biryani Sawan', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 4850, rating: 4.9, reviewCount: 256, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', description: 'Aromatic basmati rice with saffron, serves 4-5', tags: '["premium","family","popular"]', dietary: '[]', popular: 1 },
            { name: 'Wood-Fired Margherita', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2450, rating: 4.7, reviewCount: 167, image: './Images/margherita.jpg', images: '["../Images/margherita.jpg"]', cover_image: './Images/margherita.jpg', description: 'San Marzano tomatoes with buffalo mozzarella', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Seafood Paella', restaurant: 'Alhambra Restaurant', category: 'seafood', price: 5250, rating: 4.8, reviewCount: 143, image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&fit=crop', description: 'Spanish delight with prawns, mussels, calamari in saffron rice', tags: '["popular"]', dietary: '[]', popular: 1 },
            { name: 'Chocolate Lava Cake', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1450, rating: 4.9, reviewCount: 198, image: './Images/lava-cake.jpg', images: '["../Images/lava-cake.jpg"]', cover_image: './Images/lava-cake.jpg', description: 'Belgian chocolate with vanilla ice cream', tags: '["chef\'s pick"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Fish Ambul Thiyal', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 3200, rating: 4.6, reviewCount: 98, image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&fit=crop', description: 'Sour fish curry with goraka, a Sri Lankan classic', tags: '["spicy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Bruschetta Trio', restaurant: 'Gardenia Restaurant', category: 'italian', price: 1650, rating: 4.5, reviewCount: 76, image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&fit=crop', description: 'Three classic bruschetta with fresh toppings', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Coconut Rice Curry', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2100, rating: 4.7, reviewCount: 134, image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&fit=crop', description: 'Traditional coconut milk curry with aromatic rice', tags: '["spicy","popular"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Grilled Salmon', restaurant: 'Gardenia Restaurant', category: 'seafood', price: 4500, rating: 4.8, reviewCount: 112, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&fit=crop', description: 'Fresh Atlantic salmon with lemon butter sauce', tags: '["healthy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Prawn Curry', restaurant: 'Alhambra Restaurant', category: 'seafood', price: 3800, rating: 4.6, reviewCount: 87, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', description: 'Juicy prawns in spicy coconut curry', tags: '["spicy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Tiramisu', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1750, rating: 4.9, reviewCount: 156, image: './Images/lava-cake.jpg', images: '["../Images/lava-cake.jpg"]', cover_image: './Images/lava-cake.jpg', description: 'Classic Italian dessert with espresso and mascarpone', tags: '["chef\'s pick"]', dietary: '["vegetarian"]', popular: 1 },
            { name: 'Lasagna Bolognese', restaurant: 'Gardenia Restaurant', category: 'italian', price: 3200, rating: 4.7, reviewCount: 95, image: 'https://images.unsplash.com/photo-1576097472792-966c59d27fdb?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1576097472792-966c59d27fdb?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1576097472792-966c59d27fdb?w=800&fit=crop', description: 'Layers of pasta with rich meat ragù and béchamel', tags: '["popular"]', dietary: '[]', popular: 1 },
            { name: 'Caesar Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 2200, rating: 4.4, reviewCount: 67, image: 'https://images.unsplash.com/photo-1556801078-9c8d7d7d7c0e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1556801078-9c8d7d7d7c0e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1556801078-9c8d7d7d7c0e?w=800&fit=crop', description: 'Crisp romaine with parmesan and house-made dressing', tags: '["fresh"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Butter Chicken', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 3500, rating: 4.8, reviewCount: 189, image: 'https://images.unsplash.com/photo-1603898033436-6b85b6b4e6e3?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1603898033436-6b85b6b4e6e3?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1603898033436-6b85b6b4e6e3?w=800&fit=crop', description: 'Creamy tomato curry with tender chicken', tags: '["popular","premium"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Ribeye Steak', restaurant: 'Gardenia Restaurant', category: 'seafood', price: 6500, rating: 4.9, reviewCount: 145, image: 'https://images.unsplash.com/photo-1607506-9c4d5e4e9b0a?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1607506-9c4d5e4e9b0a?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1607506-9c4d5e4e9b0a?w=800&fit=crop', description: 'Premium 300-day aged ribeye with herb butter', tags: '["premium"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Lamb Kofta', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2800, rating: 4.6, reviewCount: 78, image: 'https://images.unsplash.com/photo-1587775891484-5e4e4e7e7c7e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1587775891484-5e4e4e7e7c7e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1587775891484-5e4e4e7e7c7e?w=800&fit=crop', description: 'Spiced lamb skewers with mint yogurt sauce', tags: '["spicy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Mushroom Risotto', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2600, rating: 4.5, reviewCount: 88, image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&fit=crop', description: 'Creamy arborio rice with wild mushrooms', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Greek Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 1900, rating: 4.3, reviewCount: 56, image: 'https://images.unsplash.com/photo-1527501526730-5f7e5e2e8e64?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1527501526730-5f7e5e2e8e64?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1527501526730-5f7e5e2e8e64?w=800&fit=crop', description: 'Fresh Mediterranean vegetables with feta cheese', tags: '["fresh","vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Crispy Pork Belly', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 3200, rating: 4.7, reviewCount: 102, image: 'https://images.unsplash.com/photo-1606750312574-8b2b8e8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1606750312574-8b2b8e8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1606750312574-8b2b8e8e8e8e?w=800&fit=crop', description: 'Slow-roasted pork belly with crispy skin', tags: '["popular"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Fettuccine Alfredo', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2700, rating: 4.4, reviewCount: 73, image: 'https://images.unsplash.com/photo-1556763072-1c8b8e8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1556763072-1c8b8e8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1556763072-1c8b8e8e8e8e?w=800&fit=crop', description: 'Rich parmesan cream sauce with fettuccine', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Hakka Noodles', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 1800, rating: 4.3, reviewCount: 145, image: 'https://images.unsplash.com/photo-1612873226309-3b5453f6e0d0?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1612873226309-3b5453f6e0d0?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1612873226309-3b5453f6e0d0?w=800&fit=crop', description: 'Stir-fried noodles with vegetables and soy sauce', tags: '["spicy"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Mango Cheesecake', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1950, rating: 4.7, reviewCount: 134, image: 'https://images.unsplash.com/photo-1563729768-6af6d8e8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1563729768-6af6d8e8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1563729768-6af6d8e8e8e8e?w=800&fit=crop', description: 'No-bake mango cheesecake with fresh fruit', tags: '["chef\'s pick"]', dietary: '["vegetarian"]', popular: 1 },
            { name: 'Grilled Sea Bass', restaurant: 'Gardenia Restaurant', category: 'seafood', price: 4800, rating: 4.8, reviewCount: 91, image: 'https://images.unsplash.com/photo-1519708227418-c8fd9e4e9b7e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1519708227418-c8fd9e4e9b7e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1519708227418-c8fd9e4e9b7e?w=800&fit=crop', description: 'Whole sea bass with lemon and herbs', tags: '["healthy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Chicken Wings', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2400, rating: 4.5, reviewCount: 167, image: 'https://images.unsplash.com/photo-1567695779635-d3bb9e9a49f3?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1567695779635-d3bb9e9a49f3?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1567695779635-d3bb9e9a49f3?w=800&fit=crop', description: 'Spicy buffalo wings with blue cheese dip', tags: '["spicy","popular"]', dietary: '[]', popular: 1 },
            { name: 'Margherita Pizza', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2100, rating: 4.6, reviewCount: 189, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&fit=crop', description: 'Classic tomato and mozzarella pizza', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Crab Fried Rice', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2600, rating: 4.5, reviewCount: 78, image: 'https://images.unsplash.com/photo-1603133872878-55054ea8b5b4?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1603133872878-55054ea8b5b4?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1603133872878-55054ea8b5b4?w=800&fit=crop', description: 'Fragrant rice with fresh crab meat', tags: '["popular"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Vanilla Panna Cotta', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1500, rating: 4.4, reviewCount: 112, image: 'https://images.unsplash.com/photo-1488477181946-6428a6e9e3f3?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1488477181946-6428a6e9e3f3?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1488477181946-6428a6e9e3f3?w=800&fit=crop', description: 'Creamy Italian custard with berry coulis', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Octopus Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 3500, rating: 4.6, reviewCount: 45, image: 'https://images.unsplash.com/photo-1559214754-8132646fdfd4?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1559214754-8132646fdfd4?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1559214754-8132646fdfd4?w=800&fit=crop', description: 'Grilled octopus with lemon and olive oil', tags: '["healthy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Beef Kottu', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2200, rating: 4.7, reviewCount: 234, image: 'https://images.unsplash.com/photo-1589068222229-6c0d8e8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1589068222229-6c0d8e8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1589068222229-6c0d8e8e8e8e?w=800&fit=crop', description: 'Chopped roti stir-fried with beef and spices', tags: '["popular","spicy"]', dietary: '[]', popular: 1 },
            { name: 'Pesto Pasta', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2400, rating: 4.5, reviewCount: 98, image: 'https://images.unsplash.com/photo-1473093295043-cdd812d8e7d7?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1473093295043-cdd812d8e7d7?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1473093295043-cdd812d8e7d7?w=800&fit=crop', description: 'Fresh basil pesto with pine nuts and parmesan', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Plum Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 1600, rating: 4.2, reviewCount: 34, image: 'https://images.unsplash.com/photo-1515434673824-2ab9e0b3e8e8?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1515434673824-2ab9e0b3e8e8?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1515434673824-2ab9e0b3e8e8e?w=800&fit=crop', description: 'Mixed greens with plum tomatoes and balsamic', tags: '["fresh","vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Crab Curry', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 4200, rating: 4.6, reviewCount: 67, image: 'https://images.unsplash.com/photo-1565685629987-0b0b7e7e7e7e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1565685629987-0b0b7e7e7e7e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1565685629987-0b0b7e7e7e7e?w=800&fit=crop', description: 'Spicy coconut curry with fresh crab', tags: '["spicy"]', dietary: '["gluten-free"]', popular: 0 },
            { name: 'Gulai Bananas', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 1400, rating: 4.3, reviewCount: 56, image: 'https://images.unsplash.com/photo-1607506e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1607506e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1607506e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7e7?w=800&fit=crop', description: 'Banana flower curry with coconut milk', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Dal Makhani', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 1800, rating: 4.5, reviewCount: 145, image: 'https://images.unsplash.com/photo-1543339308-7e3b9b8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1543339308-7e3b9b8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1543339308-7e3b9b8e8e8e?w=800&fit=crop', description: 'Creamy black lentils cooked overnight', tags: '["vegetarian"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Fish and Chips', restaurant: 'Gardenia Restaurant', category: 'seafood', price: 3400, rating: 4.4, reviewCount: 123, image: 'https://images.unsplash.com/photo-1579208039178-1d4de8b7c9c7?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1579208039178-1d4de8b7c9c7?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1579208039178-1d4de8b7c9c7?w=800&fit=crop', description: 'Beer-battered fish with thick-cut fries', tags: '["popular"]', dietary: '[]', popular: 1 },
            { name: 'Pad Thai', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2300, rating: 4.6, reviewCount: 167, image: 'https://images.unsplash.com/photo-1559304808-6b8e8e8e8e8e?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1559304808-6b8e8e8e8e8e?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1559304808-6b8e8e8e8e8e?w=800&fit=crop', description: 'Stir-fried rice noodles with tamarind sauce', tags: '["popular"]', dietary: '["gluten-free"]', popular: 1 },
            { name: 'Chocolate Mousse', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1600, rating: 4.5, reviewCount: 98, image: 'https://images.unsplash.com/photo-1517706960135-3c9ec4d3e0d5?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1517706960135-3c9ec4d3e0d5?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1517706960135-3c9ec4d3e0d5?w=800&fit=crop', description: 'Light and airy French chocolate mousse', tags: '["chef\'s pick"]', dietary: '["vegetarian"]', popular: 0 },
            { name: 'Samosas', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 800, rating: 4.4, reviewCount: 234, image: 'https://images.unsplash.com/photo-1601050690593-0e5ee0a0c0e0?w=800&fit=crop', images: '["https://images.unsplash.com/photo-1601050690593-0e5ee0a0c0e0?w=800&fit=crop"]', cover_image: 'https://images.unsplash.com/photo-1601050690593-0e5ee0a0c0e0?w=800&fit=crop', description: 'Crispy pastry filled with spiced vegetables', tags: '["vegetarian","popular"]', dietary: '["vegetarian"]', popular: 1 },
        ];

        const insert = db.prepare(`
            INSERT INTO menu_items (name, restaurant, category, price, rating, reviewCount, image, images, cover_image, description, tags, dietary, popular)
            VALUES (@name, @restaurant, @category, @price, @rating, @reviewCount, @image, @images, @cover_image, @description, @tags, @dietary, @popular)
        `);

        const insertMany = db.transaction((items) => {
            for (const item of items) insert.run(item);
        });
        insertMany(sampleItems);
    }
};

initDB();

// Helper to parse JSON fields
function parseItem(item) {
    try {
        item.tags = JSON.parse(item.tags || '[]');
    } catch (e) {
        item.tags = [];
    }
    try {
        item.dietary = JSON.parse(item.dietary || '[]');
    } catch (e) {
        item.dietary = [];
    }
    try {
        item.images = JSON.parse(item.images || '[]');
    } catch (e) {
        item.images = [];
    }
    item.popular = !!item.popular;
    item.active = !!item.active;
    
    // Ensure cover_image is set
    if (!item.cover_image && item.images.length > 0) {
        item.cover_image = item.images[0];
    }
    if (!item.cover_image) {
        item.cover_image = item.image || '';
    }
    
    return item;
}

// GET all active menu items (public)
router.get('/', (req, res) => {
    try {
        const items = db.prepare('SELECT * FROM menu_items WHERE active = 1 ORDER BY popular DESC, rating DESC').all();
        res.json({ success: true, items: items.map(parseItem) });
    } catch (error) {
        console.error('Menu fetch error:', error);
        res.status(500).json({ success: false, message: 'Failed to load menu' });
    }
});

// GET all menu items including inactive (admin)
router.get('/all', (req, res) => {
    try {
        const items = db.prepare('SELECT * FROM menu_items ORDER BY created_at DESC').all();
        res.json({ success: true, items: items.map(parseItem) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to load menu' });
    }
});

// GET single item
router.get('/:id', (req, res) => {
    try {
        const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
        res.json({ success: true, item: parseItem(item) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch item' });
    }
});

// POST add new menu item (admin)
router.post('/', upload.single('image'), (req, res) => {
    const { name, restaurant, category, price, rating, reviewCount, description, tags, dietary, popular } = req.body;
    const file = req.file;

    if (!name || !restaurant || !category || !price) {
        return res.status(400).json({ success: false, message: 'Missing required fields: name, restaurant, category, price' });
    }

    try {
        const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : (tags || '').split(',').map(t => t.trim()).filter(Boolean));
        const dietaryJson = JSON.stringify(Array.isArray(dietary) ? dietary : (dietary || '').split(',').map(d => d.trim()).filter(Boolean));
        const imagePath = file ? `./Images/foods/${file.filename}` : '';

        const info = db.prepare(`
            INSERT INTO menu_items (name, restaurant, category, price, rating, reviewCount, image, description, tags, dietary, popular, active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `).run(
            name, restaurant, category, parseFloat(price),
            parseFloat(rating) || 0, parseInt(reviewCount) || 0,
            imagePath, description || '',
            tagsJson, dietaryJson,
            popular === 'true' || popular === '1' ? 1 : 0
        );

        const newItem = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(info.lastInsertRowid);
        res.json({ success: true, message: 'Menu item added successfully', item: parseItem(newItem) });
    } catch (error) {
        console.error('Menu add error:', error);
        res.status(500).json({ success: false, message: 'Failed to add menu item' });
    }
});

// PUT update menu item (admin)
router.put('/:id', upload.single('image'), (req, res) => {
    const { name, restaurant, category, price, rating, reviewCount, description, tags, dietary, popular, active } = req.body;
    const file = req.file;

    if (!name || !restaurant || !category || !price) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Item not found' });

        const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : (tags || '').split(',').map(t => t.trim()).filter(Boolean));
        const dietaryJson = JSON.stringify(Array.isArray(dietary) ? dietary : (dietary || '').split(',').map(d => d.trim()).filter(Boolean));
        const imagePath = file ? `./Images/foods/${file.filename}` : existing.image;

        db.prepare(`
            UPDATE menu_items 
            SET name=?, restaurant=?, category=?, price=?, rating=?, reviewCount=?, 
                image=?, description=?, tags=?, dietary=?, popular=?, active=?
            WHERE id=?
        `).run(
            name, restaurant, category, parseFloat(price),
            parseFloat(rating) || existing.rating, parseInt(reviewCount) || existing.reviewCount,
            imagePath, description || '',
            tagsJson, dietaryJson,
            popular === 'true' || popular === '1' ? 1 : 0,
            active !== undefined ? (active === 'true' || active === '1' || active === true ? 1 : 0) : existing.active,
            req.params.id
        );

        const updatedItem = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        res.json({ success: true, message: 'Menu item updated successfully', item: parseItem(updatedItem) });
    } catch (error) {
        console.error('Menu update error:', error);
        res.status(500).json({ success: false, message: 'Failed to update menu item' });
    }
});

// PUT update menu item images (admin)
router.put('/:id/images', (req, res) => {
    const { images, coverImage } = req.body;
    
    if (!images || !Array.isArray(images) || images.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid images array' });
    }

    try {
        const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Item not found' });

        const imagesJson = JSON.stringify(images);
        const coverImg = coverImage || images[0];
        const primaryImage = coverImg;

        db.prepare(`
            UPDATE menu_items 
            SET image=?, images=?, cover_image=?
            WHERE id=?
        `).run(primaryImage, imagesJson, coverImg, req.params.id);

        const updatedItem = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        res.json({ success: true, message: 'Images updated successfully', item: parseItem(updatedItem) });
    } catch (error) {
        console.error('Menu update error:', error);
        res.status(500).json({ success: false, message: 'Failed to update menu item' });
    }
});

// DELETE menu item (admin)
router.delete('/:id', (req, res) => {
    try {
        const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Item not found' });

        db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
        res.json({ success: true, message: 'Menu item deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete menu item' });
    }
});

// PATCH toggle active status (admin soft-delete)
router.patch('/:id/toggle', (req, res) => {
    try {
        const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Item not found' });

        const newActive = existing.active ? 0 : 1;
        db.prepare('UPDATE menu_items SET active = ? WHERE id = ?').run(newActive, req.params.id);
        res.json({ success: true, active: !!newActive, message: newActive ? 'Item activated' : 'Item deactivated' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to toggle item' });
    }
});

module.exports = router;
// update 1769578200
// update 1771491606
