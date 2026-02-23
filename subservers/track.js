// Order Tracking Backend — With Database Dependency
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');

// ─── In-memory simulated rider position (per delivery target) ────
// Store riders keyed by target coords string so different destinations
// get their own simulation
const riderSims = new Map();

function getOrCreateRiderSim(targetLat, targetLng) {
    const key = `${targetLat.toFixed(4)},${targetLng.toFixed(4)}`;
    if (riderSims.has(key)) return riderSims.get(key);
    
    // Move rider ~2km away from target (about 0.018 deg lat/lng)
    const angle = Math.random() * 2 * Math.PI;
    const offset = 0.018; // ~2km
    const startLat = targetLat + Math.cos(angle) * offset;
    const startLng = targetLng + Math.sin(angle) * offset;
    
    const sim = {
        riderLat: startLat,
        riderLng: startLng,
        routeCoords: null,
        routeIndex: 0
    };
    riderSims.set(key, sim);
    return sim;
}

// Keep a reference for backwards compatibility
let simRiderLat = 6.9021;
let simRiderLng = 79.8432;
let simRouteCoords = null;
let simRouteIndex = 0;

// ─── Demo order (order_id = 0) ─────────────────────────────
const demoOrder = {
    id: 0,
    customer_name: 'Valued Customer',
    address: '42 Galle Road, Colombo 03',
    city: 'Colombo',
    phone: '+94 77 123 4567',
    status: 'preparing',
    created_at: new Date().toISOString(),
    status_updated_at: new Date().toISOString(),
    total: 4850,
    items: [
        { name: 'Grilled Chicken with Truffle Mash', item_name: 'Grilled Chicken with Truffle Mash', quantity: 2, price: 1800, item_price: 1800 },
        { name: 'Caesar Salad',                     item_name: 'Caesar Salad',                     quantity: 1, price: 950,  item_price: 950 },
        { name: 'Chocolate Lava Cake',              item_name: 'Chocolate Lava Cake',              quantity: 1, price: 800,  item_price: 800 },
        { name: 'Mineral Water (750ml)',            item_name: 'Mineral Water (750ml)',            quantity: 2, price: 250,  item_price: 250 }
    ],
    rider_name: 'Kasun Perera',
    rider_phone: '+94 77 123 4567',
    rider_vehicle: 'Motorcycle',
    rider_id: 1,
    rider_lat: 6.9021,
    rider_lng: 79.8432
};

async function geocodeAddress(address, city) {
    try {
        const query = encodeURIComponent(`${address}, ${city}`);
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
        const data = await res.json();
        if (data && data[0]) {
            return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
    } catch (_) {}
    return null;
}

// ─── GET /api/track/:orderId — Public order status ──────────
router.get('/:orderId', async (req, res) => {
    const orderId = parseInt(req.params.orderId) || 0;
    
    if (orderId > 0) {
        try {
            const dbOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
            if (dbOrder) {
                // Parse items back from JSON string
                dbOrder.items = JSON.parse(dbOrder.items);
                
                // Use stored delivery coordinates if available
                let delLat = dbOrder.delivery_lat;
                let delLng = dbOrder.delivery_lng;
                
                // If no coords stored, try to geocode the address
                if (!delLat || !delLng) {
                    const geo = await geocodeAddress(dbOrder.address, dbOrder.city || '');
                    if (geo) {
                        delLat = geo.lat;
                        delLng = geo.lng;
                        // Save geocoded coords back to DB
                        db.prepare('UPDATE orders SET delivery_lat = ?, delivery_lng = ? WHERE id = ?').run(delLat, delLng, dbOrder.id);
                    }
                }
                
                // Fallback to default Colombo coords if geocode fails
                if (!delLat || !delLng) {
                    delLat = 6.9271;
                    delLng = 79.8612;
                }
                dbOrder.delivery_lat = delLat;
                dbOrder.delivery_lng = delLng;
                
                // Get rider simulation near this delivery location
                const sim = getOrCreateRiderSim(delLat, delLng);
                dbOrder.rider_lat = sim.riderLat;
                dbOrder.rider_lng = sim.riderLng;
                dbOrder.rider_name = dbOrder.rider_id ? 'Assigned Rider' : 'Kasun Perera';
                dbOrder.rider_vehicle = 'Motorcycle';
                dbOrder.rider_phone = '+94 77 123 4567';
                
                return res.json({ success: true, order: dbOrder });
            }
        } catch (e) {
            console.error('Error fetching order for tracking:', e);
        }
    }
    
    // Fallback to demo order
    const order = { ...demoOrder };
    order.id = orderId;
    // Get rider sim near demo delivery location
    const demoDelLat = 6.9271;
    const demoDelLng = 79.8612;
    const sim = getOrCreateRiderSim(demoDelLat, demoDelLng);
    order.rider_lat = sim.riderLat;
    order.rider_lng = sim.riderLng;
    res.json({ success: true, order });
});

// ─── GET /api/track/admin/orders — All orders ────────────────
router.get('/admin/orders', (req, res) => {
    try {
        const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
        res.json({ success: true, orders: orders.map(o => ({ ...o, items: JSON.parse(o.items) })) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch orders' });
    }
});

// ─── GET /api/track/admin/riders — All riders ────────────────
router.get('/admin/riders', (req, res) => {
    res.json({ success: true, riders: [
        { id: 1, name: 'Kasun Perera',  phone: '+94 77 123 4567', vehicle: 'Motorcycle', status: 'busy',      lat: simRiderLat, lng: simRiderLng },
        { id: 2, name: 'Nuwan Silva',   phone: '+94 76 234 5678', vehicle: 'Scooter',    status: 'available', lat: 6.9100, lng: 79.8550 },
        { id: 3, name: 'Tharaka Raj',   phone: '+94 75 345 6789', vehicle: 'Motorcycle', status: 'available', lat: 6.9300, lng: 79.8700 },
    ]});
});

// ─── PUT /api/track/admin/order/:id/status — Update status ──
router.put('/admin/order/:id/status', (req, res) => {
    res.json({ success: true, message: `Order status updated to ${req.body.status || 'unknown'}` });
});

// ─── DELETE /admin/order/:id — Delete order ─────
router.delete('/admin/order/:id', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
        if (result.changes > 0) {
            res.json({ success: true, message: 'Order deleted successfully' });
        } else {
            res.status(404).json({ success: false, message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete order' });
    }
});

// ─── PUT /api/track/admin/order/:id/rider — Assign rider ─────
router.put('/api/track/admin/order/:id/rider', (req, res) => {
    res.json({ success: true, message: 'Rider assigned successfully' });
});

// ─── GET /api/track/rider/:id/location — Simulated GPS ───────
// Accepts query params: target_lat, target_lng for dynamic destinations
router.get('/rider/:id/location', async (req, res) => {
    try {
        const targetLat = parseFloat(req.query.target_lat) || 6.9271;
        const targetLng = parseFloat(req.query.target_lng) || 79.8612;

        // Get or create simulation for this destination
        const sim = getOrCreateRiderSim(targetLat, targetLng);

        // Fetch OSRM route once and cache it per destination
        if (!sim.routeCoords) {
            try {
                const url = `https://router.project-osrm.org/route/v1/driving/${sim.riderLng},${sim.riderLat};${targetLng},${targetLat}?overview=full&geometries=geojson`;
                const response = await fetch(url);
                const data = await response.json();
                if (data.routes && data.routes[0]) {
                    sim.routeCoords = data.routes[0].geometry.coordinates.map(coord => ({ lat: coord[1], lng: coord[0] }));
                } else {
                    sim.routeCoords = [{ lat: sim.riderLat, lng: sim.riderLng }, { lat: targetLat, lng: targetLng }];
                }
            } catch (e) {
                sim.routeCoords = [{ lat: sim.riderLat, lng: sim.riderLng }, { lat: targetLat, lng: targetLng }];
            }
            sim.routeIndex = 0;
        }

        // Advance along the route by a few coordinates per request
        const step = 3;
        sim.routeIndex = Math.min(sim.routeIndex + step, sim.routeCoords.length - 1);
        const pos = sim.routeCoords[sim.routeIndex];

        sim.riderLat = pos.lat;
        sim.riderLng = pos.lng;

        res.json({ success: true, lat: sim.riderLat, lng: sim.riderLng });
    } catch (err) {
        res.json({ success: true, lat: simRiderLat, lng: simRiderLng });
    }
});

// ─── GET /api/track/admin/analysis — Food sales analysis by month ───
router.get('/admin/analysis', (req, res) => {
    // Generate monthly food analytics data (simulated based on demo order)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Simulate food popularity data for each month
    const foodItems = [
        { name: 'Chicken Biryani Sawan', color: '#9f1239' },
        { name: 'Pasta Alla Boscaiola', color: '#c9a96e' },
        { name: 'Chocolate Lava Cake', color: '#be185d' },
        { name: 'Seafood Paella', color: '#7c0a2e' },
        { name: 'Wood-Fired Margherita', color: '#10b981' }
    ];
    
    // Generate random order counts per month for each food
    const monthlyData = months.map((month, idx) => {
        const data = { month };
        foodItems.forEach(food => {
            // Simulate seasonal variation - more orders in winter months
            const baseOrders = 20 + Math.sin(idx * 0.5) * 15;
            const noise = Math.random() * 30;
            data[food.name] = Math.round(baseOrders + noise);
        });
        return data;
    });
    
    res.json({ 
        success: true, 
        monthlyData,
        foodItems: foodItems.map(f => f.name)
    });
});

module.exports = router;
// update 1767674728
// update 1768196714
// update 1768385755
// update 1768793414
// update 1769840129
// update 1770012030
// update 1770016549
// update 1770268525
// update 1770789621
// update 1771473606
// update 1771817458
