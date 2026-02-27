// Vyon Assistant AI Chat Support Backend v4
// Uses PyTorch .pth model via Python subprocess for intent classification
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');
const { spawn } = require('child_process');
const path = require('path');

// ─── Spawn Python Inference Server ────────────────────────────
let pythonProcess = null;
let pythonReady = false;
let pendingResolve = null;
let pendingBuffer = '';

function startPythonServer() {
    const pyPath = path.join(__dirname, '..', 'python_model', 'inference_server.py');
    const activateCmd = "source /home/missari/.pyenv/versions/actress311/bin/activate && python3 '" + pyPath + "'";
    
    pythonProcess = spawn('/bin/bash', ['-c', activateCmd], {
        stdio: ['pipe', 'pipe', 'pipe'],
        cwd: path.join(__dirname, '..')
    });
    
    pythonProcess.stdout.on('data', (data) => {
        const lines = data.toString().split('\n');
        for (const line of lines) {
            if (!line.trim()) continue;
            if (line.trim() === 'READY') {
                pythonReady = true;
                console.log('✅ Python PyTorch inference server ready');
                if (pendingResolve) {
                    pendingResolve();
                    pendingResolve = null;
                }
            } else if (pendingResolve) {
                try {
                    const result = JSON.parse(line.trim());
                    pendingResolve(result);
                    pendingResolve = null;
                } catch (e) {
                    // Buffer incomplete JSON
                    pendingBuffer += line;
                }
            }
        }
    });
    
    pythonProcess.stderr.on('data', (data) => {
        // Only log if not training output
        const msg = data.toString();
        if (!msg.includes('Epoch') && !msg.includes('loss')) {
            console.error('Python stderr:', msg);
        }
    });
    
    pythonProcess.on('exit', (code) => {
        console.log(`Python process exited (code ${code}), restarting...`);
        pythonReady = false;
        setTimeout(startPythonServer, 1000);
    });
    
    // Timeout if not ready after 30s
    setTimeout(() => {
        if (!pythonReady) {
            console.log('Python model not ready in time, using fallback mode');
            pythonReady = true; // Allow fallback processing
        }
    }, 30000);
}

startPythonServer();

// ─── Query the Python model ────────────────────────────────────
function queryPyTorch(message) {
    return new Promise((resolve) => {
        if (!pythonProcess || !pythonReady) {
            return resolve({ intent: 'none', confidence: 0 });
        }
        
        const handler = (result) => {
            resolve(result);
        };
        
        pendingResolve = handler;
        pythonProcess.stdin.write(message + '\n');
        
        // Timeout after 5s
        setTimeout(() => {
            if (pendingResolve === handler) {
                pendingResolve = null;
                resolve({ intent: 'none', confidence: 0 });
            }
        }, 5000);
    });
}

// ─── Conversation Context Memory ────────────────────────────────
const conversationContext = new Map();
setInterval(() => {
    const now = Date.now();
    for (const [sessionId, ctx] of conversationContext.entries()) {
        if (now - ctx.lastActive > 30 * 60 * 1000) {
            conversationContext.delete(sessionId);
        }
    }
}, 30 * 60 * 1000);

// ─── Helper: Get menu items from DB ────────────────────────────
function getMenuItems(options = {}) {
    const { category, limit, sortBy, search, maxPrice } = options;
    let sql = 'SELECT * FROM menu_items WHERE active = 1';
    const params = [];
    
    if (category && category !== 'all') {
        sql += ' AND category = ?';
        params.push(category);
    }
    if (maxPrice) {
        sql += ' AND price <= ?';
        params.push(maxPrice);
    }
    if (search) {
        sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    
    if (sortBy === 'popular') sql += ' ORDER BY popular DESC, reviewCount DESC';
    else if (sortBy === 'price_low') sql += ' ORDER BY price ASC';
    else if (sortBy === 'price_high') sql += ' ORDER BY price DESC';
    else if (sortBy === 'rating') sql += ' ORDER BY rating DESC';
    else sql += ' ORDER BY popular DESC, rating DESC';
    
    if (limit) {
        sql += ' LIMIT ?';
        params.push(limit);
    }
    
    try {
        const items = db.prepare(sql).all(...params);
        return items.map(item => {
            try { item.tags = JSON.parse(item.tags || '[]'); } catch(e) { item.tags = []; }
            try { item.dietary = JSON.parse(item.dietary || '[]'); } catch(e) { item.dietary = []; }
            return item;
        });
    } catch(e) {
        return [];
    }
}

// ─── Helper: Format menu items as HTML response ────────────────
function formatMenuList(items, title) {
    if (!items || items.length === 0) {
        return "I couldn't find any dishes matching your request. 😕<br><br>Try asking about:<br>• Our full menu<br>• Italian dishes<br>• Sri Lankan specialties<br>• Desserts";
    }
    
    let response = `<strong>${title}</strong><br><br>`;
    const displayItems = items.slice(0, 6);
    displayItems.forEach(item => {
        const priceStr = `LKR ${Number(item.price).toLocaleString()}`;
        const ratingStr = `⭐ ${item.rating}/5`;
        const tagsStr = (item.tags || []).filter(t => t !== 'popular').slice(0, 2).join(', ');
        const dietaryStr = (item.dietary || []).join(', ');
        
        response += `• <strong>${item.name}</strong> — ${priceStr} (${ratingStr})`;
        if (tagsStr) response += ` <span style="font-size:0.85em;color:rgba(255,255,255,0.5)">[${tagsStr}]</span>`;
        if (dietaryStr) response += ` <span style="font-size:0.85em;color:#22c55e">[${dietaryStr}]</span>`;
        response += `<br>`;
    });
    
    if (items.length > 6) {
        response += `<br><span style="font-size:0.85em;color:rgba(255,255,255,0.4)">...and ${items.length - 6} more dishes.</span>`;
    }
    response += `<br><br>Would you like to know more about any specific dish? 😊`;
    return response;
}

// ─── Helper: Format single dish details ────────────────────────
function formatDishDetail(matchedDish) {
    const price = `LKR ${Number(matchedDish.price).toLocaleString()}`;
    const rating = `⭐ ${matchedDish.rating}/5 (${matchedDish.reviewCount} reviews)`;
    const tags = (matchedDish.tags || []).join(', ');
    const dietary = (matchedDish.dietary || []).join(', ');
    
    let response = `<strong>${matchedDish.name}</strong><br><br>`;
    response += `🏪 <strong>From:</strong> ${matchedDish.restaurant}<br>`;
    response += `💰 <strong>Price:</strong> ${price}<br>`;
    response += `${rating}<br>`;
    response += `📝 ${matchedDish.description || 'A delightful dish from our chefs.'}<br>`;
    if (tags) response += `🏷️ ${tags}<br>`;
    if (dietary) response += `🥗 <span style="color:#22c55e">${dietary}</span><br>`;
    response += `<br>Would you like to add this to your cart? 🛒`;
    return response;
}

// ─── Helper: Find dish by name (fuzzy matching) ────────────────
function findDishByName(lowerMessage, allItems) {
    let matched = allItems.find(item => lowerMessage.includes(item.name.toLowerCase()));
    if (matched) return matched;
    
    const dishKeywords = {
        'pasta': ['pasta', 'boscaiola'],
        'biryani': ['biryani', 'chicken biryani'],
        'paella': ['paella', 'seafood paella'],
        'pizza': ['pizza', 'margherita'],
        'salad': ['salad', 'caprese'],
        'curry': ['curry', 'coconut rice', 'prawn curry'],
        'cake': ['cake', 'lava cake', 'chocolate'],
        'salmon': ['salmon', 'grilled salmon'],
        'prawn': ['prawn', 'prawn curry'],
        'tiramisu': ['tiramisu'],
        'caprese': ['caprese'],
        'bruschetta': ['bruschetta'],
        'thiyal': ['thiyal', 'ambul thiyal', 'fish'],
        'margherita': ['margherita'],
        'coconut': ['coconut', 'coconut rice'],
        'seafood': ['seafood', 'paella'],
        'chicken': ['chicken', 'biryani'],
        'fish': ['fish', 'thiyal', 'salmon'],
        'rice': ['rice', 'biryani', 'coconut rice', 'curry'],
    };
    
    for (const [keyword, aliases] of Object.entries(dishKeywords)) {
        if (aliases.some(a => lowerMessage.includes(a))) {
            matched = allItems.find(item => 
                item.name.toLowerCase().includes(keyword) ||
                aliases.some(a => item.name.toLowerCase().includes(a))
            );
            if (matched) return matched;
        }
    }
    return null;
}

// ─── Keyword-based fallback routing ────────────────────────────
function keywordRoute(lower) {
    if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|yo|sup|howdy)\b/.test(lower)) return 'greeting';
    if (/\b(thank|thanks|thx|appreciate)\b/.test(lower)) return 'thanks';
    if (/\b(price|cost|expensive|cheap|how\s*much|rate|pricing|afford|budget|lkr|rupees?|high\s*cost|low\s*cost|cheapest|most\s*expensive|priciest)\b/.test(lower)) return 'price';
    if (/\b(hour|open|close|operating|timing|today|tomorrow|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday|daily|now)\b/.test(lower)) return 'hours';
    if (/\b(delivery|deliver|shipping|ship|how\s*long|arrive|arrival|wait|mins?|minutes?|area|zone|colombo|fee|charge|free|minimum)\b/.test(lower)) return 'delivery';
    if (/\b(menu|dish|dishes|foods?|items|what.*(have|serve|cook|offer|sell)|recommend|suggest|popular|best.?seller|bestseller|what.*eat|what.*order|what.*good|what.*hot|which.*(are|is))\b/.test(lower)) return 'menu';
    if (/\b(italian|sri\s*lankan|srilankan|seafood|sea\s*foods?|salads?|desserts?)\b/.test(lower)) return 'category';
    if (/\b(vegetarian|vegan|gluten.?free|allerg|diet|healthy|halal|spicy)\b/.test(lower)) return 'dietary';
    if (/\b(order|status|track|my.?order|order.?id|confirmation|placed|receipt|pending|preparing|out.*delivery|delivered|rider)\b/.test(lower)) return 'order';
    if (/\b(contact|support|help|phone|call|email|whatsapp|reach|talk|speak|hotline|number)\b/.test(lower)) return 'contact';
    if (/\b(location|address|where|restaurant|alhambra|gardenia|near|find)\b/.test(lower)) return 'location';
    if (/\b(pay|payment|card|visa|mastercard|amex|cash|method|secure|refund|cancel)\b/.test(lower)) return 'payment';
    if (/\b(offer|deal|promo|discount|coupon|sale|special|combo)\b/.test(lower)) return 'promotions';
    if (/\b(pasta|biryani|paella|pizza|margherita|prawn|salmon|curry|tiramisu|lava\s*cake|caprese|bruschetta|boscaiola|thiyal|coconut|rice|chicken|fish|dessert|chocolate)\b/.test(lower)) return 'dish_lookup';
    return null;
}

// ─── Sanity check: does predicted intent match the keywords? ───
function intentSanityCheck(intent, lower) {
    // If the model predicts something that doesn't match ANY keyword for that intent, flag it
    const intentKeywords = {
        'greeting': ['hi','hello','hey','good morning','good afternoon','good evening','yo','sup','howdy','whats up','how are you'],
        'thanks': ['thank','thanks','thx','appreciate'],
        'menu': ['menu','dish','dishes','food','items','what','recommend','suggest','popular','best seller','eat','order','offer','serve','cook'],
        'price': ['price','cost','expensive','cheap','how much','rate','pricing','afford','budget','lkr','rupees','cheapest','priciest'],
        'category': ['italian','sri lankan','seafood','salad','dessert','category','type','food'],
        'dietary': ['vegetarian','vegan','gluten','diet','healthy','allerg','spicy','halal'],
        'hours': ['hour','open','close','operating','timing','today','tomorrow','weekend','monday','tuesday','wednesday','thursday','friday','saturday','sunday','daily','now','time'],
        'delivery': ['delivery','deliver','shipping','arrive','wait','minute','area','colombo','fee','charge','free','minimum'],
        'order': ['order','track','status','pending','preparing','rider','receipt','confirmation'],
        'contact': ['contact','phone','call','email','whatsapp','support','help','hotline','number'],
        'location': ['location','address','where','near','oxford street','gardenia','alhambra','find'],
        'payment': ['payment','pay','card','visa','mastercard','amex','cash','refund','cancel'],
        'promotions': ['offer','deal','promo','discount','coupon','sale','special','combo'],
        'dish_lookup': ['pasta','biryani','paella','pizza','tiramisu','salad','curry','salmon','prawn','cake','caprese','bruschetta','thiyal','coconut','margherita','chicken','fish','rice','chocolate','seafood','lava cake','grilled','describe','tell me about','what is','details'],
    };
    
    const keywords = intentKeywords[intent] || [];
    return keywords.some(k => lower.includes(k));
}

// ─── Intent Handlers ────────────────────────────────────────────
function handleGreeting() {
    const greetings = [
        "Hello! 👋 Welcome to Vyon London! I can help you with our menu, prices, delivery, and more. What would you like to know? 😊",
        "Hi there! 🎉 I'm your Vyon assistant. Ask me about dishes, prices, or anything about our restaurant!",
        "Hey! 👋 Great to see you! I can tell you about our menu, recommend dishes, or help with your order. What do you need?"
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
}

function handleThanks() {
    return "You're welcome! 😊 Enjoy your Vyon London experience! If you need anything else, just ask!";
}

function handleMenu(lowerMessage) {
    if (/\b(popular|best.?seller|trending|favorite|hot|top)\b/.test(lowerMessage)) {
        const popularItems = getMenuItems({ sortBy: 'popular', limit: 6 });
        return formatMenuList(popularItems, "🔥 Our Most Popular Dishes");
    } else {
        const items = getMenuItems({ sortBy: 'popular', limit: 8 });
        return formatMenuList(items, "🍽️ Our Full Menu Selection");
    }
}

function handlePrice() {
    const allItems = getMenuItems({});
    const cheapest = [...allItems].sort((a, b) => a.price - b.price).slice(0, 3);
    const priciest = [...allItems].sort((a, b) => b.price - a.price).slice(0, 3);
    
    let response = `<strong>💰 Vyon London Pricing Guide</strong><br><br>`;
    response += `<strong>🟢 Most Affordable Options:</strong><br>`;
    cheapest.forEach(item => response += `• ${item.name} — <strong>LKR ${Number(item.price).toLocaleString()}</strong><br>`);
    response += `<br><strong>🔴 Premium Dishes (Highest Cost):</strong><br>`;
    priciest.forEach(item => response += `• ${item.name} — <strong>LKR ${Number(item.price).toLocaleString()}</strong><br>`);
    response += `<br><strong>📊 Price Ranges:</strong><br>`;
    response += `• Salads & Starters: LKR 1,000 — 2,500<br>• Main Dishes: LKR 2,500 — 5,500<br>• Desserts: LKR 1,000 — 1,800<br><br>`;
    response += `Want me to show dishes within a specific budget? Just ask! 💰`;
    return response;
}

function handleCategory(lowerMessage) {
    let category = null, categoryDisplay = '';
    if (/\bitalian\b/.test(lowerMessage)) { category = 'italian'; categoryDisplay = '🇮🇹 Italian'; }
    else if (/\bsri\s*lankan|srilankan\b/.test(lowerMessage)) { category = 'srilankan'; categoryDisplay = '🇱🇰 Sri Lankan'; }
    else if (/\bseafood|sea\s*foods?\b/.test(lowerMessage)) { category = 'seafood'; categoryDisplay = '🦐 Seafood'; }
    else if (/\bsalads?\b/.test(lowerMessage)) { category = 'salads'; categoryDisplay = '🥗 Salads'; }
    else if (/\bdesserts?\b/.test(lowerMessage)) { category = 'desserts'; categoryDisplay = '🍰 Desserts'; }
    
    if (category) {
        const items = getMenuItems({ category, sortBy: 'popular', limit: 6 });
        return formatMenuList(items, `${categoryDisplay} Specialties at Vyon London`);
    } else {
        let response = `<strong>📋 Menu Categories</strong><br><br>`;
        const cats = [{key:'italian',display:'🇮🇹 Italian'},{key:'srilankan',display:'🇱🇰 Sri Lankan'},{key:'seafood',display:'🦐 Seafood'},{key:'salads',display:'🥗 Salads'},{key:'desserts',display:'🍰 Desserts'}];
        const allItems = getMenuItems({});
        cats.forEach(c => { const count = allItems.filter(i => i.category === c.key).length; if (count > 0) response += `• ${c.display}: <strong>${count}</strong> dishes<br>`; });
        response += `<br>Which category interests you? 😊`;
        return response;
    }
}

function handleDietary(lowerMessage) {
    const allItems = getMenuItems({});
    let filter = [];
    if (/\b(vegetarian|veg)\b/.test(lowerMessage)) filter.push('vegetarian');
    if (/\bgluten.?free\b/.test(lowerMessage)) filter.push('gluten-free');
    if (/\bspicy\b/.test(lowerMessage)) filter.push('spicy');
    
    if (filter.length > 0) {
        const filtered = allItems.filter(item => { const d = item.dietary || []; return filter.some(f => d.includes(f)); });
        if (filtered.length > 0) return formatMenuList(filtered, `🥗 ${filter.join(' & ').charAt(0).toUpperCase() + filter.join(' & ').slice(1)} Options`);
        else return "We don't have specific items matching that preference right now, but our chefs can accommodate special requests! Contact us for custom orders. 😊";
    }
    return `<strong>🥗 Dietary Options</strong><br><br>• 🌿 Vegetarian: Caprese Salad, Margherita Pizza, Tiramisu<br>• 🌾 Gluten-Free: Grilled Salmon, Coconut Rice Curry, Prawn Curry<br>• 🌶️ Spicy: Chicken Biryani, Fish Ambul Thiyal, Prawn Curry<br><br>Ask about any preference!`;
}

function handleHours() {
    return `<strong>🕙 Operating Hours</strong><br><br>📅 <strong>Every Day</strong>: 10:00 AM — 10:00 PM<br><br>🎉 Open 7 days a week, including weekends and public holidays!<br><br>⏰ Last orders at 9:30 PM for timely delivery.<br><br>Order online or visit us! 😊`;
}

function handleDelivery(lowerMessage) {
    let response = `<strong>🚚 Delivery Information</strong><br><br>`;
    if (/\b(fee|charge|cost|price)\b/.test(lowerMessage)) response += `💰 <strong>Delivery Fee:</strong> LKR 300<br>🎉 <strong>Free Delivery:</strong> On orders over LKR 3,000<br><br>📍 We deliver across Colombo 01-15 areas!`;
    else if (/\b(free|minimum)\b/.test(lowerMessage)) response += `🎉 <strong>Free Delivery</strong> on orders above LKR 3,000!<br><br>Standard fee is LKR 300 for orders below LKR 3,000.`;
    else if (/\b(area|zone|colombo|where)\b/.test(lowerMessage)) response += `📍 We deliver across <strong>Colombo 01-15</strong> areas.<br><br>🌍 Expanding to more areas soon!`;
    else response += `⏱️ <strong>Delivery Time:</strong> Within <strong>45 minutes</strong><br>💰 <strong>Fee:</strong> LKR 300 (Free for orders over LKR 3,000)<br>📍 <strong>Area:</strong> Colombo 01-15<br><br>Our riders ensure your food arrives hot and fresh! 🏍️`;
    response += `<br><br>Would you like to place an order? 😊`;
    return response;
}

function handleOrder() {
    return `<strong>📦 Order Assistance</strong><br><br>To check your order status:<br><br>1️⃣ <strong>Online:</strong> Visit <a href="/track" style="color:#c9a96e;text-decoration:underline;">Order Tracking</a><br>2️⃣ <strong>My Orders:</strong> Check <a href="/myorder" style="color:#c9a96e;text-decoration:underline;">Order History</a><br>3️⃣ <strong>Call:</strong> 📞 (+94) 777 864 864<br><br>Have your order ID ready for faster service! ✨`;
}

function handleContact() {
    return `<strong>📞 Contact Vyon London</strong><br><br>📞 <strong>Phone:</strong> (+94) 777 864 864<br>✉️ <strong>Email:</strong> orders@vyonlondon.com<br>💬 <strong>WhatsApp:</strong> <a href="https://wa.me/+94777864864" style="color:#25d366;text-decoration:underline;">Chat on WhatsApp</a><br>📍 <strong>Address:</strong> 123 Oxford Street, London, W1D 2JD<br><br>Our team is available during operating hours! 😊`;
}

function handleLocation() {
    return `<strong>📍 Our Location</strong><br><br>🏪 <strong>Address:</strong> 123 Oxford Street, London, W1D 2JD<br><br>🍝 <strong>Gardenia Restaurant</strong> — Italian & International<br>🍛 <strong>Alhambra Restaurant</strong> — Sri Lankan & Seafood<br><br>🚚 We deliver to Colombo 01-15 areas!<br><br>Order online for quick delivery! 🛵`;
}

function handlePayment() {
    return `<strong>💳 Payment Methods</strong><br><br>We accept:<br><br>💳 <strong>Credit/Debit Cards:</strong> Visa, Mastercard, Amex<br>💵 <strong>Cash on Delivery</strong> (select areas)<br><br>🔒 256-bit encrypted secure payments. Your data is protected! ✅`;
}

function handlePromotions() {
    const popularItems = getMenuItems({ sortBy: 'popular', limit: 4 });
    let response = `<strong>🎉 Special Offers</strong><br><br>🔥 <strong>Popular Choices:</strong><br>`;
    popularItems.forEach(item => response += `• ${item.name} — LKR ${Number(item.price).toLocaleString()}<br>`);
    response += `<br>🚚 <strong>Free Delivery</strong> on orders over LKR 3,000!<br><br>Follow us on social media for the latest deals! 😊`;
    return response;
}

function handleDishLookup(lowerMessage) {
    const allItems = getMenuItems({});
    const matched = findDishByName(lowerMessage, allItems);
    if (matched) return formatDishDetail(matched);
    return formatMenuList(allItems.slice(0, 6), "🍽️ Here are our available dishes:");
}

function handleFallback() {
    let response = `I'm here to help! 😊 Ask me about:<br><br>`;
    response += `🍽️ <strong>Menu</strong> — "What dishes do you have?"<br>`;
    response += `💰 <strong>Prices</strong> — "How much is biryani?", "Cheapest dish?"<br>`;
    response += `🥗 <strong>Dietary</strong> — "Vegetarian options?"<br>`;
    response += `🚚 <strong>Delivery</strong> — "Delivery time?", "Free delivery?"<br>`;
    response += `🕙 <strong>Hours</strong> — "Are you open now?"<br>`;
    response += `📦 <strong>Orders</strong> — "Track my order"<br><br>`;
    response += `Just type your question! 🎉`;
    return response;
}

// ─── GET /api/assistant/query ─────────────────────────────────
router.get('/query', async (req, res) => {
    const message = (req.query.message || '').trim();
    const sessionId = req.query.sessionId || 'default';
    
    if (!message) {
        return res.json({ success: true, response: "Hello! 👋 I'm your Vyon London assistant. How can I help you today? 😊" });
    }
    
    const lower = message.toLowerCase();
    let response = '';
    
    try {
        // Get conversation context
        if (!conversationContext.has(sessionId)) {
            conversationContext.set(sessionId, { lastIntent: null, lastDish: null, history: [], lastActive: Date.now() });
        }
        const ctx = conversationContext.get(sessionId);
        ctx.lastActive = Date.now();
        ctx.history.push({ message: lower, timestamp: Date.now() });
        if (ctx.history.length > 10) ctx.history.shift();
        
        // Step 1: Try PyTorch model for intent classification
        const pyResult = await queryPyTorch(message);
        let intent = pyResult.intent;
        const confidence = pyResult.confidence;
        
        // Step 2: Sanity check - does model prediction make sense for this query?
        let effectiveIntent = intent;
        const passesSanity = intentSanityCheck(intent, lower);
        
        if (intent === 'none' || intent === 'fallback' || !passesSanity || confidence < 0.5) {
            // Fall back to keyword routing
            const kwIntent = keywordRoute(lower);
            if (kwIntent) {
                effectiveIntent = kwIntent;
            } else {
                // Check if dish name is mentioned
                const dishKeywords = ['pasta','biryani','paella','pizza','margherita','prawn','salmon','curry','tiramisu','lava cake','caprese','bruschetta','boscaiola','thiyal','coconut','rice','chicken','fish','chocolate','seafood'];
                if (dishKeywords.some(k => lower.includes(k))) {
                    effectiveIntent = 'dish_lookup';
                } else {
                    effectiveIntent = 'fallback';
                }
            }
        }
        
        // Step 3: Route to handler
        switch (effectiveIntent) {
            case 'greeting': response = handleGreeting(); break;
            case 'thanks': response = handleThanks(); break;
            case 'menu': response = handleMenu(lower); break;
            case 'price': response = handlePrice(); break;
            case 'category': response = handleCategory(lower); break;
            case 'dietary': response = handleDietary(lower); break;
            case 'hours': response = handleHours(); break;
            case 'delivery': response = handleDelivery(lower); break;
            case 'order': response = handleOrder(); break;
            case 'contact': response = handleContact(); break;
            case 'location': response = handleLocation(); break;
            case 'payment': response = handlePayment(); break;
            case 'promotions': response = handlePromotions(); break;
            case 'dish_lookup': response = handleDishLookup(lower); break;
            default: response = handleFallback();
        }
        ctx.lastIntent = effectiveIntent;
        
    } catch (error) {
        console.error('Assistant error:', error);
        response = "I'm sorry, I encountered an issue. Please try again or contact us at 📞 (+94) 777 864 864. 😊";
    }
    
    res.json({ success: true, response });
});

module.exports = router;// update 1767332701
// update 1767594622
// update 1767678333
// update 1768546807
// update 1769668236
// update 1770197457
// update 1770696008
// update 1771323320
// update 1772171146
