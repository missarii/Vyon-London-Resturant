const db = require('better-sqlite3')('./database.sqlite');
const fs = require('fs');
const path = require('path');

console.log("Starting real database seed...");

// 1. Clear old data from menu_items, users, orders, attendance, employees, riders
db.prepare('DELETE FROM menu_items').run();
db.prepare("DELETE FROM users WHERE email != 'admin@gmail.com'").run();
db.prepare('DELETE FROM orders').run();
db.prepare('DELETE FROM attendance').run();
db.prepare('DELETE FROM employees').run();
db.prepare('DELETE FROM riders').run();

// 2. Generate Real Food Items from Images
const foodsDir = path.join(__dirname, 'Frontend', 'Images', 'foods');
let images = [];
if (fs.existsSync(foodsDir)) {
    images = fs.readdirSync(foodsDir).filter(f => f.match(/\.(jpg|jpeg|png|webp)$/i));
}

const categories = ['italian', 'srilankan', 'salads', 'desserts', 'seafood'];
const stmtFood = db.prepare(`
    INSERT INTO menu_items (name, restaurant, category, price, rating, reviewCount, image, description, tags, dietary, popular, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
`);

db.transaction(() => {
    images.forEach((img, i) => {
        // Format name from filename: chicken-penne-pasta.jpg -> Chicken Penne Pasta
        let name = img.replace(/\.[^/.]+$/, "").replace(/-/g, " ").replace(/_/g, " ");
        name = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        
        const category = categories[i % categories.length];
        const restaurant = (category === 'srilankan' || category === 'seafood') ? 'Alhambra Restaurant' : 'Gardenia Restaurant';
        const price = Math.floor(1500 + Math.random() * 4500);
        const rating = (4.0 + Math.random() * 1.0).toFixed(1);
        const reviewCount = Math.floor(20 + Math.random() * 300);
        const imagePath = `./Images/foods/${img}`;
        const popular = Math.random() > 0.7 ? 1 : 0;
        const tags = `["premium"]`;

        stmtFood.run(name, restaurant, category, price, rating, reviewCount, imagePath, `Authentic and delicious ${name}, freshly prepared for you.`, tags, '[]', popular);
    });
})();
console.log(`Inserted ${images.length} real food items.`);

// 3. Generate Specific Employees
const specificEmployees = [
    "Restaurant Manager", "Kitchen Manager", "Executive Chef", "Sous Chef", 
    "Line Cook", "Prep Cook", "Pastry Chef", "Kitchen Assistant", 
    "Dishwasher", "Kitchen Cleaner"
];

const empStmt = db.prepare('INSERT INTO employees (name, employee_id, hourly_rate, shift_hours) VALUES (?, ?, ?, ?)');
let employeeIds = [];
db.transaction(() => {
    specificEmployees.forEach((role, idx) => {
        const info = empStmt.run(role, `EMP-${idx+1}`, 10 - (idx * 0.5), 8);
        employeeIds.push(info.lastInsertRowid);
    });
})();
console.log("Inserted 10 specific employees.");

// 4. Generate Specific Riders
const specificRiders = [
    { name: "John Smith", email: "john@rider.rt" },
    { name: "Emily Johnson", email: "emily@rider.rt" },
    { name: "Michael Brown", email: "michael@rider.rt" },
    { name: "Sarah Davis", email: "sarah@rider.rt" },
    { name: "David Wilson", email: "david@rider.rt" },
    { name: "Jessica Miller", email: "jessica@rider.rt" },
    { name: "Daniel Moore", email: "daniel@rider.rt" },
    { name: "Olivia Taylor", email: "olivia@rider.rt" },
    { name: "James Anderson", email: "james@rider.rt" },
    { name: "Sophia Thomas", email: "sophia@rider.rt" }
];

const riderStmt = db.prepare(`
    INSERT INTO riders (name, email, phone, vehicle_type, national_id, age, status, temp_password) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const userStmt = db.prepare('INSERT INTO users (name, email, password, role, otp_verified) VALUES (?, ?, ?, ?, 1)');

db.transaction(() => {
    specificRiders.forEach((r, idx) => {
        riderStmt.run(r.name, r.email, `077${1000000 + idx}`, 'Motorcycle', `90123456${idx}V`, 25 + (idx % 10), 'approved', 'password123');
        userStmt.run(r.name, r.email, 'password123', 'rider');
    });
})();
console.log("Inserted 10 specific riders.");

// 5. Generate Users & Orders
const orderStmt = db.prepare(`
    INSERT INTO orders (user_id, customer_name, email, phone, address, city, notes, items, total, status, payment_method, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
`);

db.transaction(() => {
    // Generate 10 specific customers
    for(let i=1; i<=10; i++) {
        userStmt.run(`Customer User ${i}`, `customer${i}@example.com`, 'password123', 'customer');
    }

    const statuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
    
    // Generate 30 Orders tied to those customers
    for (let i = 1; i <= 30; i++) {
        const customerNum = (i % 10) + 1;
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const total = 1500 + Math.floor(Math.random() * 5000);
        const timeOffset = `-${Math.floor(Math.random() * 30)} days`;
        const items = JSON.stringify([{ name: 'Special Item', quantity: 1, price: total }]);
        
        orderStmt.run(customerNum, `Customer User ${customerNum}`, `customer${customerNum}@example.com`, '0770000000', '123 Test St', 'London', '', items, total, status, 'Visa', timeOffset);
    }
})();
console.log("Inserted 10 users and 30 orders.");

// 6. Generate 3 months of attendance (approx 90 days) for the 10 Employees
const attendStmt = db.prepare('INSERT INTO attendance (employee_id, action, time_recorded) VALUES (?, ?, ?)');
db.transaction(() => {
    const now = new Date();
    for (let d = 90; d >= 0; d--) {
        const dateStr = new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        for (const empId of employeeIds) {
            if (Math.random() < 0.9) { // 90% chance they showed up
                const signIn = `${dateStr}T09:00:00.000Z`;
                attendStmt.run(empId, 'sign_in', signIn);
                const signOut = `${dateStr}T17:00:00.000Z`;
                attendStmt.run(empId, 'sign_out', signOut);
            }
        }
    }
})();
console.log("Inserted 3 months of attendance.");

console.log("Real Data Seeding Complete!");
