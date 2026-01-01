const db = require('better-sqlite3')('./database.sqlite');
const fs = require('fs');

console.log("Seeding database with sample data...");

// Generate 200 Food Items
const categories = ['italian', 'srilankan', 'salads', 'desserts', 'seafood'];
const images = [
    '/Images/pasta.jpg', '/Images/biryani.jpg', '/Images/caprese-salad.jpg', 
    '/Images/lava-cake.jpg', '/Images/margherita.jpg', '/Images/caprese.jpg'
];
const adjectives = ['Spicy', 'Creamy', 'Classic', 'Royal', 'Authentic', 'Premium', 'Fresh', 'Savory', 'Sweet', 'Tangy'];
const bases = ['Pasta', 'Pizza', 'Biryani', 'Salad', 'Cake', 'Curry', 'Seafood Platter', 'Kottu', 'Tiramisu', 'Risotto'];
const tagsOptions = ['["Spicy"]', '["Vegetarian"]', '["Popular"]', '["Premium"]', '["Chef Pick"]', '["Gluten-free"]'];

let foodCount = 0;
const stmt = db.prepare(`
    INSERT INTO menu_items (name, restaurant, category, price, rating, reviewCount, image, description, tags, dietary, popular, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
`);

db.transaction(() => {
    for (let i = 1; i <= 200; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const restaurant = category === 'srilankan' ? 'Alhambra' : 'Gardenia';
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const base = bases[Math.floor(Math.random() * bases.length)];
        const name = `${adj} ${base} ${i}`;
        const price = Math.floor(1000 + Math.random() * 4000);
        const rating = (3.5 + Math.random() * 1.5).toFixed(1);
        const reviewCount = Math.floor(10 + Math.random() * 200);
        const image = images[Math.floor(Math.random() * images.length)];
        const tags = tagsOptions[Math.floor(Math.random() * tagsOptions.length)];
        const popular = Math.random() > 0.8 ? 1 : 0;
        
        stmt.run(name, restaurant, category, price, rating, reviewCount, image, "A delicious and premium dish made with the finest ingredients.", tags, '[]', popular);
        foodCount++;
    }
})();

console.log(`Inserted ${foodCount} food items.`);

// Generate Users
const users = [
    { name: 'John Doe', email: 'john@example.com', pass: 'password123', role: 'customer' },
    { name: 'Jane Smith', email: 'jane@example.com', pass: 'password123', role: 'customer' },
    { name: 'Mark Rider', email: 'rider1@example.com', pass: 'rider123', role: 'rider' },
    { name: 'Sarah Rider', email: 'rider2@example.com', pass: 'rider123', role: 'rider' }
];

const userStmt = db.prepare('INSERT OR IGNORE INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)');
users.forEach(u => userStmt.run(u.name, u.email, u.pass, u.role));
console.log(`Inserted sample users.`);

// Generate Orders
const orderStmt = db.prepare(`
    INSERT INTO orders (user_id, customer_name, email, phone, address, city, notes, items, total, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
`);

const sampleItems = JSON.stringify([
    { name: 'Spicy Pasta', quantity: 2, price: 1500 },
    { name: 'Classic Salad', quantity: 1, price: 1000 }
]);

const statuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
db.transaction(() => {
    for (let i = 0; i < 30; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const total = 4000;
        const timeOffset = `-${Math.floor(Math.random() * 30)} days`;
        orderStmt.run(1, 'John Doe', 'john@example.com', '0771234567', '123 Main St', 'London', 'No onions', sampleItems, total, status, timeOffset);
    }
})();
console.log(`Inserted 30 orders.`);

// Generate Riders
const riderStmt = db.prepare('INSERT INTO riders (name, email, phone, vehicle_type, national_id, status) VALUES (?, ?, ?, ?, ?, ?)');
riderStmt.run('Mark Rider', 'rider1@example.com', '0771112222', 'Motorcycle', '901234567V', 'approved');
riderStmt.run('Sarah Rider', 'rider2@example.com', '0773334444', 'Bicycle', '801234567V', 'approved');
riderStmt.run('Tom Pending', 'tom@example.com', '0775556666', 'Car', '951234567V', 'pending');
console.log(`Inserted 3 riders.`);

console.log("Seeding complete!");
