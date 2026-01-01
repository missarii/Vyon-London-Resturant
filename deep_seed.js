const db = require('better-sqlite3')('./database.sqlite');
const fs = require('fs');

console.log("Starting deep database seed...");

// 1. Drop and recreate riders table
db.prepare('DROP TABLE IF EXISTS riders').run();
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

// 2. Clear old data from menu_items, users, orders, attendance, employees
db.prepare('DELETE FROM menu_items').run();
db.prepare("DELETE FROM users WHERE email != 'admin@gmail.com'").run();
db.prepare('DELETE FROM orders').run();
db.prepare('DELETE FROM attendance').run();
db.prepare('DELETE FROM employees').run();

// 3. Generate 200 Unique Food Items
const categories = ['italian', 'srilankan', 'salads', 'desserts', 'seafood'];
const keywords = ['pasta', 'curry', 'salad', 'cake', 'seafood', 'pizza', 'soup', 'grill'];
const adjectives = ['Spicy', 'Creamy', 'Classic', 'Royal', 'Authentic', 'Premium', 'Fresh', 'Savory', 'Sweet', 'Tangy', 'Roasted', 'Zesty', 'Crispy'];
const bases = ['Pasta', 'Pizza', 'Biryani', 'Salad', 'Cake', 'Curry', 'Platter', 'Kottu', 'Tiramisu', 'Risotto', 'Soup', 'Steak'];
const tagsOptions = ['["Spicy"]', '["Vegetarian"]', '["Popular"]', '["Premium"]', '["Chef Pick"]', '["Gluten-free"]', '["Spicy", "Popular"]'];

const stmtFood = db.prepare(`
    INSERT INTO menu_items (name, restaurant, category, price, rating, reviewCount, image, description, tags, dietary, popular, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
`);

db.transaction(() => {
    for (let i = 1; i <= 200; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const restaurant = category === 'srilankan' ? 'Alhambra' : 'Gardenia';
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const base = bases[Math.floor(Math.random() * bases.length)];
        const name = `${adj} ${base} ${i}`; // unique name
        const price = Math.floor(1000 + Math.random() * 4000);
        const rating = (3.5 + Math.random() * 1.5).toFixed(1);
        const reviewCount = Math.floor(10 + Math.random() * 200);
        
        // Random image from loremflickr
        const kw = keywords[Math.floor(Math.random() * keywords.length)];
        const image = `https://loremflickr.com/800/600/food,${kw}?random=${i}`;
        
        const tags = tagsOptions[Math.floor(Math.random() * tagsOptions.length)];
        const popular = Math.random() > 0.8 ? 1 : 0;
        
        stmtFood.run(name, restaurant, category, price, rating, reviewCount, image, "A delicious and premium dish crafted with passion and the finest ingredients.", tags, '[]', popular);
    }
})();
console.log("Inserted 200 food items.");

// 4. Generate Users & Orders
const userStmt = db.prepare('INSERT INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)');
const orderStmt = db.prepare(`
    INSERT INTO orders (user_id, customer_name, email, phone, address, city, notes, items, total, status, payment_method, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
`);

db.transaction(() => {
    // 5 customers
    for(let i=1; i<=5; i++) {
        userStmt.run(`Customer ${i}`, `customer${i}@example.com`, 'password123', 'customer');
    }

    const statuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
    const paymentMethods = ['Visa', 'Mastercard', 'PayPal', 'Cash on Delivery'];
    
    // 15 Orders
    for (let i = 1; i <= 15; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const pm = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
        const total = 1500 + Math.floor(Math.random() * 5000);
        const timeOffset = `-${Math.floor(Math.random() * 10)} days`;
        const items = JSON.stringify([{ name: 'Random Item', quantity: 1, price: total }]);
        
        orderStmt.run(1, `Customer ${i % 5 + 1}`, `customer${i % 5 + 1}@example.com`, '0770000000', '123 Fake St', 'London', '', items, total, status, pm, timeOffset);
    }
})();
console.log("Inserted mock users and 15 orders.");

// 5. Generate 15 Employees
const empStmt = db.prepare('INSERT INTO employees (name, employee_id, hourly_rate, shift_hours) VALUES (?, ?, ?, ?)');
let employeeIds = [];
db.transaction(() => {
    for (let i = 1; i <= 15; i++) {
        const info = empStmt.run(`Employee ${i}`, `EMP-${i}`, 5 + Math.random()*5, 8);
        employeeIds.push(info.lastInsertRowid);
    }
})();
console.log("Inserted 15 employees.");

// 6. Generate 3 months of attendance (approx 90 days)
const attendStmt = db.prepare('INSERT INTO attendance (employee_id, action, time_recorded) VALUES (?, ?, ?)');
db.transaction(() => {
    const now = new Date();
    for (let d = 90; d >= 0; d--) {
        const dateStr = new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        for (const empId of employeeIds) {
            // 90% chance they showed up
            if (Math.random() < 0.9) {
                // Sign in around 9 AM
                const signIn = `${dateStr}T09:00:00.000Z`;
                attendStmt.run(empId, 'sign_in', signIn);
                
                // Sign out around 5 PM
                const signOut = `${dateStr}T17:00:00.000Z`;
                attendStmt.run(empId, 'sign_out', signOut);
            }
        }
    }
})();
console.log("Inserted 3 months of attendance (approx 2700 records).");

// 7. Generate 10 Riders
const riderStmt = db.prepare(`
    INSERT INTO riders (name, email, phone, vehicle_type, national_id, age, status, temp_password) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
db.transaction(() => {
    for (let i = 1; i <= 10; i++) {
        const status = i <= 5 ? 'approved' : 'pending';
        riderStmt.run(`Rider ${i}`, `rider${i}@example.com`, '0771112222', 'Motorcycle', '901234567V', 25+i, status, 'temp123');
        if (status === 'approved') {
            userStmt.run(`Rider ${i}`, `rider${i}@example.com`, 'temp123', 'rider');
        }
    }
})();
console.log("Inserted 10 riders.");

console.log("Deep Seeding Complete!");
