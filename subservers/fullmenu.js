// Vyon London - Full Menu JavaScript
// Features: DB-backed menu loading, filters, cart, reviews

// ============================================================
// State Management
// ============================================================
let menuItems = [];
let filteredItems = [];
let reviews = [];
let cart = [];
let currentUser = null;
let maxPrice = 7000;
let activeCategory = 'all';
let activeDietary = [];
let minRating = 0;
// maxPrice defined above with current user
let searchQuery = '';
let currentSort = 'popular';
let currentDishId = null;
let currentDishName = null;
let reviewRating = 0;

// ============================================================
// Sample fallback data (used when API is unavailable)
// ============================================================
const sampleMenuItems = [
    { id: 1, name: 'Pasta Alla Boscaiola', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2950, rating: 4.8, reviewCount: 124, image: './Images/pasta.jpg', description: 'Creamy mushroom sauce with fresh herbs', tags: ['popular'], dietary: [], popular: true },
    { id: 2, name: 'Classic Caprese Salad', restaurant: 'Gardenia Restaurant', category: 'salads', price: 1850, rating: 5.0, reviewCount: 89, image: './Images/caprese-salad.jpg', description: 'Fresh buffalo mozzarella with heirloom tomatoes', tags: ['fresh', 'vegetarian'], dietary: ['vegetarian'], popular: false },
    { id: 3, name: 'Chicken Biryani Sawan', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 4850, rating: 4.9, reviewCount: 256, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', description: 'Aromatic basmati rice with saffron, serves 4-5', tags: ['premium', 'family', 'popular'], dietary: [], popular: true },
    { id: 4, name: 'Wood-Fired Margherita', restaurant: 'Gardenia Restaurant', category: 'italian', price: 2450, rating: 4.7, reviewCount: 167, image: './Images/margherita.jpg', description: 'San Marzano tomatoes with buffalo mozzarella', tags: ['vegetarian'], dietary: ['vegetarian'], popular: false },
    { id: 5, name: 'Seafood Paella', restaurant: 'Alhambra Restaurant', category: 'seafood', price: 5250, rating: 4.8, reviewCount: 143, image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&fit=crop', description: 'Spanish delight with prawns, mussels, calamari in saffron rice', tags: ['popular'], dietary: [], popular: true },
    { id: 6, name: 'Chocolate Lava Cake', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1450, rating: 4.9, reviewCount: 198, image: './Images/lava-cake.jpg', description: 'Belgian chocolate with vanilla ice cream', tags: ["chef's pick"], dietary: ['vegetarian'], popular: false },
    { id: 7, name: 'Fish Ambul Thiyal', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 3200, rating: 4.6, reviewCount: 98, image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&fit=crop', description: 'Sour fish curry with goraka, a Sri Lankan classic', tags: ['spicy'], dietary: ['gluten-free'], popular: false },
    { id: 8, name: 'Bruschetta Trio', restaurant: 'Gardenia Restaurant', category: 'italian', price: 1650, rating: 4.5, reviewCount: 76, image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&fit=crop', description: 'Three classic bruschetta with fresh toppings', tags: ['vegetarian'], dietary: ['vegetarian'], popular: false },
    { id: 9, name: 'Coconut Rice Curry', restaurant: 'Alhambra Restaurant', category: 'srilankan', price: 2100, rating: 4.7, reviewCount: 134, image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=800&fit=crop', description: 'Traditional coconut milk curry with aromatic rice', tags: ['spicy', 'popular'], dietary: ['gluten-free'], popular: true },
    { id: 10, name: 'Grilled Salmon', restaurant: 'Gardenia Restaurant', category: 'seafood', price: 4500, rating: 4.8, reviewCount: 112, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&fit=crop', description: 'Fresh Atlantic salmon with lemon butter sauce', tags: ['healthy'], dietary: ['gluten-free'], popular: false },
    { id: 11, name: 'Prawn Curry', restaurant: 'Alhambra Restaurant', category: 'seafood', price: 3800, rating: 4.6, reviewCount: 87, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&fit=crop', description: 'Juicy prawns in spicy coconut curry', tags: ['spicy'], dietary: ['gluten-free'], popular: false },
    { id: 12, name: 'Tiramisu', restaurant: 'Gardenia Restaurant', category: 'desserts', price: 1750, rating: 4.9, reviewCount: 156, image: './Images/lava-cake.jpg', description: 'Classic Italian dessert with espresso and mascarpone', tags: ["chef's pick"], dietary: ['vegetarian'], popular: true }
];

// Sample reviews
const sampleReviews = [
    { id: 1, name: 'Sarah Kumar', rating: 5, text: 'The Chicken Biryani Sawan was absolutely incredible!', date: '2026-06-15', dish: 'Chicken Biryani Sawan' },
    { id: 2, name: 'Michael Rodriguez', rating: 5, text: 'Best pasta I\'ve had outside of Italy. Truly premium!', date: '2026-06-12', dish: 'Pasta Alla Boscaiola' },
    { id: 3, name: 'Amara Perera', rating: 4.5, text: 'Ordered the Seafood Paella for a family dinner. Everyone was impressed!', date: '2026-06-10', dish: 'Seafood Paella' },
    { id: 4, name: 'David Silva', rating: 5, text: 'The Chocolate Lava Cake is to die for! Perfectly melted chocolate center.', date: '2026-06-08', dish: 'Chocolate Lava Cake' },
    { id: 5, name: 'Priya Sharma', rating: 5, text: 'The Caprese Salad was fresh and delicious. Great for vegetarians!', date: '2026-06-05', dish: 'Classic Caprese Salad' },
    { id: 6, name: 'James Wilson', rating: 4.5, text: 'The Fish Ambul Thiyal brought back memories of authentic Sri Lankan cooking.', date: '2026-06-01', dish: 'Fish Ambul Thiyal' },
    { id: 7, name: 'Nimal Perera', rating: 5, text: 'Prawn Curry was amazing! Perfectly spiced.', date: '2026-06-18', dish: 'Prawn Curry' },
    { id: 8, name: 'Emma Thompson', rating: 4, text: 'The Grilled Salmon was delicious! The lemon butter sauce was perfect.', date: '2026-06-14', dish: 'Grilled Salmon' },
    { id: 9, name: 'Raj Patel', rating: 5, text: 'Tiramisu is the best I\'ve ever had!', date: '2026-06-11', dish: 'Tiramisu' },
    { id: 10, name: 'Lisa Chen', rating: 4.5, text: 'The Coconut Rice Curry was delightful!', date: '2026-06-09', dish: 'Coconut Rice Curry' }
];

// ============================================================
// Initialize Page
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    checkAuth();
    await loadMenuItems();
    loadReviews();
    initializeCart();
    setupEventListeners();
}

// ============================================================
// Auth
// ============================================================
function checkAuth() {
    const user = localStorage.getItem('user');
    if (user) {
        try {
            currentUser = JSON.parse(user);
        } catch(e) {
            currentUser = null;
        }
        updateAuthUI();
        if (currentUser) loadCartFromDB();
    } else {
        currentUser = null;
        cart = [];
        updateCartBadge();
        renderCartItems();
        updateAuthUI();
    }
}

async function loadCartFromDB() {
    if (!currentUser) return;
    // First load from localStorage as immediate state
    const savedCart = localStorage.getItem('vyonCart');
    if (savedCart) {
        try { cart = JSON.parse(savedCart); } catch (e) { cart = []; }
        updateCartBadge();
        renderCartItems();
    }
    // Then try to sync from DB
    try {
        const response = await fetch(`/api/cart/${currentUser.id}`);
        const data = await response.json();
        if (data.success && data.items && data.items.length > 0) {
            cart = data.items.map(item => ({
                name: item.item_name,
                price: item.item_price,
                quantity: item.quantity
            }));
            saveCart();
            updateCartBadge();
            renderCartItems();
        }
    } catch (error) {
        console.warn('Could not load cart from DB, using localStorage:', error);
    }
}

function updateAuthUI() {
    const authLink = document.getElementById('authLink');
    const cartButton = document.getElementById('cartButton');
    
    if (currentUser) {
        if (authLink) {
            authLink.innerHTML = `<i class="fa-solid fa-user text-gold"></i><span class="text-sm font-medium text-gold">${currentUser.name.split(' ')[0]}</span>`;
            authLink.href = '#';
            authLink.onclick = function(e) { e.preventDefault(); toggleUserDropdown(); };
        }
        if (cartButton) cartButton.style.display = 'flex';
    } else {
        if (cartButton) cartButton.style.display = 'none';
    }
}

function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.toggle('hidden');
}

async function logout() {
    if (currentUser && cart.length > 0) await syncCartToDB();
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch (e) {}
    localStorage.removeItem('user');
    localStorage.removeItem('vyonCart');
    cart = [];
    currentUser = null;
    updateCartBadge();
    renderCartItems();
    updateAuthUI();
    window.location.href = 'index.html';
}

// ============================================================
// Menu Loading
// ============================================================
async function loadMenuItems() {
    menuItems = typeof DISHES_DATA !== 'undefined' ? [...DISHES_DATA] : [...sampleMenuItems];

    filteredItems = [...menuItems];
    renderMenuItems();
    updateResultsCount();
}

function loadReviews() {
    reviews = [...sampleReviews];
}

// ============================================================
// Render Menu Items
// ============================================================
function renderMenuItems() {
    const grid = document.getElementById('dishesGrid');
    const noResults = document.getElementById('noResults');

    if (filteredItems.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
    }

    noResults.classList.add('hidden');

    grid.innerHTML = filteredItems.map((item, index) => `
        <div class="dish-card rounded-3xl overflow-hidden group" 
             data-id="${item.id}" 
             data-category="${item.category}" 
             data-price="${item.price}" 
             data-rating="${item.rating}" 
             data-dietary="${(item.dietary || []).join(',')}"
             style="animation-delay: ${index * 0.05}s">
            <div class="relative overflow-hidden">
                <img src="${item.cover_image || item.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&fit=crop'}" 
                     class="card-image w-full h-72 object-cover" 
                     alt="${item.name}"
                     onerror="this.src='https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&fit=crop'">
                <div class="absolute top-4 left-4 flex gap-2 z-10 flex-wrap">
                    ${renderTags(item.tags)}
                </div>
                <div class="absolute top-4 right-4 z-10">
                    <button onclick="toggleFavorite(this)" class="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all">
                        <i class="fa-regular fa-heart"></i>
                    </button>
                </div>
                <div class="review-badge">
                    <i class="fa-solid fa-star text-gold text-xs"></i>
                    <span>${item.rating}</span>
                    <span class="text-white/40 text-xs">(${item.reviewCount})</span>
                </div>
            </div>
            <div class="card-content p-8">
                <div class="flex items-center gap-1 mb-3">
                    <div class="text-gold text-xs">${renderStars(item.rating)}</div>
                    <span class="text-white/40 text-xs ml-2">(${item.rating})</span>
                </div>
                <h4 class="font-display font-semibold text-2xl text-white mb-2">${item.name}</h4>
                <p class="text-white/40 text-sm mb-1">${item.restaurant}</p>
                <p class="text-white/30 text-xs mb-6">${item.description}</p>
                <div class="flex justify-between items-center">
                    <span class="price-tag text-3xl">LKR ${Number(item.price).toLocaleString()}</span>
                    <button onclick="addToCart(this, '${item.name.replace(/'/g, "\\'")}', ${item.price})" 
                            class="add-btn bg-primary hover:bg-primaryDark text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-primary/30">
                        <i class="fa-solid fa-plus mr-2"></i>Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    setTimeout(makeDishCardsClickable, 100);
}

function renderTags(tags) {
    if (!tags || !Array.isArray(tags)) return '';
    return tags.map(tag => {
        if (tag === 'popular') return '<span class="tag-badge"><i class="fa-solid fa-fire text-xs"></i> Popular</span>';
        if (tag === "chef's pick") return '<span class="tag-badge" style="background:rgba(201,169,110,0.2);color:var(--gold);border-color:rgba(201,169,110,0.3)"><i class="fa-solid fa-heart text-xs"></i> Chef\'s Pick</span>';
        if (tag === 'vegetarian') return '<span class="tag-badge" style="background:rgba(34,197,94,0.2);color:#22c55e;border-color:rgba(34,197,94,0.3)"><i class="fa-solid fa-leaf text-xs"></i> Vegetarian</span>';
        if (tag === 'spicy') return '<span class="tag-badge" style="background:rgba(239,68,68,0.2);color:#ef4444;border-color:rgba(239,68,68,0.3)"><i class="fa-solid fa-pepper-hot text-xs"></i> Spicy</span>';
        if (tag === 'premium') return '<span class="tag-badge"><i class="fa-solid fa-crown text-xs"></i> Premium</span>';
        if (tag === 'family') return '<span class="tag-badge" style="background:rgba(201,169,110,0.2);color:var(--gold);border-color:rgba(201,169,110,0.3)"><i class="fa-solid fa-users text-xs"></i> Family</span>';
        if (tag === 'fresh') return '<span class="tag-badge" style="background:rgba(34,197,94,0.2);color:#22c55e;border-color:rgba(34,197,94,0.3)"><i class="fa-solid fa-seedling text-xs"></i> Fresh</span>';
        if (tag === 'healthy') return '<span class="tag-badge" style="background:rgba(34,197,94,0.2);color:#22c55e;border-color:rgba(34,197,94,0.3)"><i class="fa-solid fa-heart-pulse text-xs"></i> Healthy</span>';
        return `<span class="tag-badge">${tag}</span>`;
    }).join('');
}

function renderStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) stars += '<i class="fa-solid fa-star"></i>';
        else if (i - 0.5 <= rating) stars += '<i class="fa-solid fa-star-half-stroke"></i>';
        else stars += '<i class="fa-regular fa-star"></i>';
    }
    return stars;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ============================================================
// Filter Functions
// ============================================================
function filterMenu() {
    applyFilters();
}

function toggleCategory(element) {
    document.querySelectorAll('.filter-option[data-category]').forEach(opt => opt.classList.remove('active'));
    element.classList.add('active');
    activeCategory = element.dataset.category;
    // Sync mobile category pills
    document.querySelectorAll('.category-pill').forEach(pill => {
        pill.classList.toggle('active', pill.dataset.cat === activeCategory);
    });
    applyFilters();
}

function filterCategory(element, category) {
    document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
    element.classList.add('active');
    activeCategory = category;
    // Sync sidebar
    document.querySelectorAll('.filter-option[data-category]').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.category === category);
    });
    applyFilters();
}

function toggleRating(element) {
    document.querySelectorAll('.filter-option[data-rating]').forEach(opt => opt.classList.remove('active'));
    element.classList.add('active');
    minRating = parseInt(element.dataset.rating);
    applyFilters();
}

function toggleDietary(element) {
    const dietary = element.dataset.dietary;
    if (element.classList.contains('active')) {
        element.classList.remove('active');
        activeDietary = activeDietary.filter(d => d !== dietary);
    } else {
        element.classList.add('active');
        activeDietary.push(dietary);
    }
    applyFilters();
}

function updatePriceFilter() {
    const slider = document.getElementById('priceRange');
    const valueDisplay = document.getElementById('priceValue');
    maxPrice = parseInt(slider.value);
    valueDisplay.textContent = `LKR ${maxPrice.toLocaleString()}`;
    applyFilters();
}

function applyFilters() {
    filteredItems = menuItems.filter(item => {
        if (activeCategory !== 'all' && item.category !== activeCategory) return false;
        if (item.price > maxPrice) return false;
        if (minRating > 0 && item.rating < minRating) return false;
        if (activeDietary.length > 0) {
            const hasAll = activeDietary.every(diet => (item.dietary || []).includes(diet));
            if (!hasAll) return false;
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            if (!item.name.toLowerCase().includes(q) &&
                !item.description.toLowerCase().includes(q) &&
                !item.restaurant.toLowerCase().includes(q)) return false;
        }
        return true;
    });
    sortFilteredItems();
    renderMenuItems();
    updateResultsCount();
}

function sortMenu() {
    currentSort = document.getElementById('sortSelect').value;
    applyFilters();
}

function sortFilteredItems() {
    switch (currentSort) {
        case 'popular': filteredItems.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || b.reviewCount - a.reviewCount); break;
        case 'rating': filteredItems.sort((a, b) => b.rating - a.rating); break;
        case 'price-low': filteredItems.sort((a, b) => a.price - b.price); break;
        case 'price-high': filteredItems.sort((a, b) => b.price - a.price); break;
        case 'name': filteredItems.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
}

function clearAllFilters() {
    activeCategory = 'all';
    document.querySelectorAll('.filter-option[data-category]').forEach(opt => opt.classList.remove('active'));
    const allCat = document.querySelector('.filter-option[data-category="all"]');
    if (allCat) allCat.classList.add('active');
    maxPrice = 7000;
    const priceRange = document.getElementById('priceRange');
    if (priceRange) priceRange.value = 7000;
    const priceValue = document.getElementById('priceValue');
    if (priceValue) priceValue.textContent = 'LKR 7,000';
    minRating = 0;
    document.querySelectorAll('.filter-option[data-rating]').forEach(opt => opt.classList.remove('active'));
    activeDietary = [];
    document.querySelectorAll('.filter-option[data-dietary]').forEach(opt => opt.classList.remove('active'));
    searchQuery = '';
    const menuSearch = document.getElementById('menuSearch');
    if (menuSearch) menuSearch.value = '';
    currentSort = 'popular';
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.value = 'popular';
    applyFilters();
}

function updateResultsCount() {
    const el = document.getElementById('resultsCount');
    if (el) el.textContent = filteredItems.length;
}

// ============================================================
// Cart Functions
// ============================================================
function initializeCart() {
    if (!currentUser) {
        cart = [];
        updateCartBadge();
        renderCartItems();
        return;
    }

    const savedCart = localStorage.getItem('vyonCart');
    if (savedCart) {
        try { cart = JSON.parse(savedCart); } catch (e) { cart = []; }
    }
    updateCartBadge();
    renderCartItems();
}

function addToCart(button, name, price) {
    if (!currentUser) {
        showToast('⚠️ Please login first to add items to cart!');
        setTimeout(() => { window.location.href = 'authpage.html'; }, 1500);
        return;
    }

    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price: Number(price), quantity: 1 });
    }
    saveCart();
    updateCartBadge();
    renderCartItems();
    syncCartToDB();

    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fa-solid fa-check mr-2"></i>Added!';
    button.style.background = '#16a34a';
    setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = '';
    }, 1500);
    showToast(`${name} added to cart!`);
}

function updateCartQuantity(name, delta) {
    const item = cart.find(i => i.name === name);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) cart = cart.filter(i => i.name !== name);
    }
    saveCart();
    updateCartBadge();
    renderCartItems();
    syncCartToDB();
}

function removeFromCart(name) {
    cart = cart.filter(i => i.name !== name);
    saveCart();
    updateCartBadge();
    renderCartItems();
    syncCartToDB();
}

function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="text-center text-white/40 py-12">
                <i class="fa-solid fa-shopping-basket text-4xl mb-4 block"></i>
                <p class="text-lg font-medium mb-2">Your cart is empty</p>
                <p class="text-sm">Add delicious dishes to get started!</p>
            </div>`;
        if (cartTotal) cartTotal.textContent = 'LKR 0';
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="flex items-start gap-4 py-4 border-b border-white/5 last:border-0">
            <div class="flex-1 min-w-0">
                <div class="text-white font-medium text-sm leading-tight mb-1 truncate">${item.name}</div>
                <div class="text-gold text-xs font-semibold">LKR ${Number(item.price).toLocaleString()}</div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
                <button onclick="updateCartQuantity('${item.name.replace(/'/g, "\\'")}', -1)" 
                        class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all text-sm font-bold">
                    <i class="fa-solid fa-minus text-xs"></i>
                </button>
                <span class="text-white font-bold text-sm w-6 text-center">${item.quantity}</span>
                <button onclick="updateCartQuantity('${item.name.replace(/'/g, "\\'")}', 1)" 
                        class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all text-sm font-bold">
                    <i class="fa-solid fa-plus text-xs"></i>
                </button>
                <button onclick="removeFromCart('${item.name.replace(/'/g, "\\'")}')"
                        class="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-400 flex items-center justify-center transition-all ml-1">
                    <i class="fa-solid fa-trash text-xs"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (cartTotal) cartTotal.textContent = `LKR ${total.toLocaleString()}`;
}

function saveCart() {
    localStorage.setItem('vyonCart', JSON.stringify(cart));
}

function updateCartBadge() {
    const cartBadge = document.getElementById('cartBadge');
    if (!cartBadge) return;
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    if (itemCount > 0) {
        cartBadge.style.display = 'flex';
        cartBadge.textContent = itemCount;
    } else {
        cartBadge.style.display = 'none';
    }
}

async function syncCartToDB() {
    if (!currentUser || cart.length === 0) return;
    try {
        await fetch('/api/cart/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, items: cart })
        });
    } catch (error) {
        console.error('Failed to sync cart:', error);
    }
}

function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (!cartSidebar) return;
    cartSidebar.classList.toggle('translate-x-full');
    // Close review sidebar if open
    const reviewSidebar = document.getElementById('review-sidebar');
    if (reviewSidebar && !cartSidebar.classList.contains('translate-x-full')) {
        reviewSidebar.classList.add('translate-x-full');
    }
}

function handleCartClick() {
    if (!currentUser) {
        showToast('⚠️ Please login first to view your cart!');
        setTimeout(() => { window.location.href = 'authpage.html'; }, 1500);
        return;
    }
    renderCartItems();
    toggleCart();
}

function proceedToCheckout() {
    if (!currentUser) {
        showToast('⚠️ Please login first to checkout!');
        setTimeout(() => { window.location.href = 'authpage.html'; }, 1500);
        return;
    }
    if (cart.length === 0) {
        showToast('Your cart is empty. Add some items first!');
        return;
    }
    saveCart();
    window.location.href = '/checkout';
}

// ============================================================
// Favorite Toggle
// ============================================================
function toggleFavorite(button) {
    const icon = button.querySelector('i');
    if (icon.classList.contains('fa-regular')) {
        icon.classList.replace('fa-regular', 'fa-solid');
        button.classList.add('text-red-400');
        showToast('Added to favorites!');
    } else {
        icon.classList.replace('fa-solid', 'fa-regular');
        button.classList.remove('text-red-400');
    }
}

// ============================================================
// Search & Filter Controls
// ============================================================
function toggleSearch() {
    const searchOverlay = document.getElementById('search-overlay');
    if (!searchOverlay) return;
    searchOverlay.classList.toggle('hidden');
    if (!searchOverlay.classList.contains('hidden')) {
        document.getElementById('search-input')?.focus();
    }
}

function toggleMobileFilter() {
    const sidebar = document.getElementById('filterSidebar');
    const overlay = document.getElementById('filterOverlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('open');
}

// ============================================================
// Toast Notification
// ============================================================
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================================================
// Setup Event Listeners
// ============================================================
function setupEventListeners() {
    // Search input in sidebar
    const searchInput = document.getElementById('menuSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            applyFilters();
        });
    }

    // Search overlay input
    const searchOverlayInput = document.getElementById('search-input');
    if (searchOverlayInput) {
        searchOverlayInput.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase();
            const results = document.getElementById('search-results');
            if (!results) return;
            if (!q) { results.innerHTML = ''; return; }
            const matches = menuItems.filter(item =>
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q)
            ).slice(0, 6);
            results.innerHTML = matches.map(item => `
                <div class="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                     onclick="document.getElementById('search-overlay').classList.add('hidden'); showToast('${item.name.replace(/'/g, "\\'")}' — LKR ${Number(item.price).toLocaleString()}')">
                    <img src="${item.cover_image || item.image}" class="w-16 h-16 rounded-xl object-cover" onerror="this.src='https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&fit=crop'" alt="${item.name}">
                    <div class="flex-1">
                        <div class="text-white font-semibold">${item.name}</div>
                        <div class="text-white/40 text-sm">${item.restaurant}</div>
                        <div class="text-gold font-bold text-sm">LKR ${Number(item.price).toLocaleString()}</div>
                    </div>
                    <button onclick="event.stopPropagation(); addToCart(this, '${item.name.replace(/'/g, "\\'")}', ${item.price}); document.getElementById('search-overlay').classList.add('hidden')"
                            class="bg-primary hover:bg-primaryDark text-white px-4 py-2 rounded-full text-sm font-semibold transition-all">
                        Add
                    </button>
                </div>
            `).join('') || '<p class="text-white/40 text-center py-8">No dishes found</p>';
        });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
        const authContainer = document.getElementById('authContainer');
        const dropdown = document.getElementById('userDropdown');
        if (authContainer && !authContainer.contains(e.target)) {
            if (dropdown) dropdown.classList.add('hidden');
        }
    });

    // Scroll header effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.glass-header');
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
    });

    // ESC key to close overlays
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('search-overlay')?.classList.add('hidden');
            document.getElementById('cart-sidebar')?.classList.add('translate-x-full');
            document.getElementById('review-sidebar')?.classList.add('translate-x-full');
        }
    });
}

// ============================================================
// Review Sidebar Functions
// ============================================================
function openReviewSidebar(dishId, dishName) {
    currentDishId = dishId;
    currentDishName = dishName;
    const dishNameEl = document.getElementById('review-dish-name');
    if (dishNameEl) dishNameEl.textContent = dishName;
    loadDishReviews(dishId);
    const sidebar = document.getElementById('review-sidebar');
    if (sidebar) sidebar.classList.remove('translate-x-full');
    const minimizedBar = document.getElementById('minimized-review-bar');
    if (minimizedBar) { minimizedBar.classList.add('hidden'); minimizedBar.classList.remove('visible'); }
    resetReviewForm();
}

function closeReviewSidebar() {
    const sidebar = document.getElementById('review-sidebar');
    if (sidebar) sidebar.classList.add('translate-x-full');
    const minimizedBar = document.getElementById('minimized-review-bar');
    if (minimizedBar) { minimizedBar.classList.add('hidden'); minimizedBar.classList.remove('visible'); }
    currentDishId = null;
    currentDishName = null;
}

function toggleReviewSidebar() {
    const sidebar = document.getElementById('review-sidebar');
    const minimizedBar = document.getElementById('minimized-review-bar');
    if (sidebar) sidebar.classList.add('translate-x-full');
    if (minimizedBar) {
        minimizedBar.classList.remove('hidden');
        setTimeout(() => minimizedBar.classList.add('visible'), 10);
        const nameEl = document.getElementById('minimized-dish-name');
        if (nameEl) nameEl.textContent = currentDishName || 'Reviews';
        const badge = document.getElementById('review-count-badge');
        if (badge) {
            const dishReviews = reviews.filter(r => r.dish === currentDishName);
            badge.textContent = dishReviews.length;
        }
    }
}

function restoreReviewSidebar() {
    const sidebar = document.getElementById('review-sidebar');
    const minimizedBar = document.getElementById('minimized-review-bar');
    if (minimizedBar) { minimizedBar.classList.remove('visible'); setTimeout(() => minimizedBar.classList.add('hidden'), 500); }
    if (sidebar) sidebar.classList.remove('translate-x-full');
}

function loadDishReviews(dishId) {
    const dish = menuItems.find(item => item.id === dishId);
    if (!dish) return;
    const dishReviews = reviews.filter(r => r.dish === dish.name);
    const reviewsList = document.getElementById('reviews-list');
    if (!reviewsList) return;

    if (dishReviews.length === 0) {
        reviewsList.innerHTML = `
            <div class="text-center py-12">
                <i class="fa-regular fa-comment-dots text-4xl text-white/20 mb-4 block"></i>
                <p class="text-white/40 mb-2">No reviews yet</p>
                <p class="text-white/30 text-sm">Be the first to review this dish!</p>
            </div>`;
        return;
    }

    reviewsList.innerHTML = dishReviews.map(review => `
        <div class="review-item">
            <div class="review-item-header">
                <div class="review-item-author">
                    <div class="review-item-avatar">${review.name.split(' ').map(n => n[0]).join('')}</div>
                    <div>
                        <div class="review-item-name">${review.name}</div>
                        <div class="review-item-date">${formatDate(review.date)}</div>
                    </div>
                </div>
                <div class="review-item-rating">${renderStars(review.rating)}</div>
            </div>
            <p class="review-item-text">${review.text}</p>
        </div>
    `).join('');
}

function setReviewRating(rating) {
    reviewRating = rating;
    const el = document.getElementById('review-rating-value');
    if (el) el.value = rating;
    updateReviewStars();
}

function hoverStars(rating) {
    const stars = document.querySelectorAll('#review-star-input .star-input');
    stars.forEach((star, index) => star.classList.toggle('active', index < rating));
}

function resetStars() { updateReviewStars(); }

function updateReviewStars() {
    const stars = document.querySelectorAll('#review-star-input .star-input');
    stars.forEach((star, index) => star.classList.toggle('active', index < reviewRating));
}

function resetReviewForm() {
    reviewRating = 0;
    const rv = document.getElementById('review-rating-value');
    if (rv) rv.value = '0';
    const rn = document.getElementById('review-user-name');
    if (rn) rn.value = '';
    const rt = document.getElementById('review-text');
    if (rt) rt.value = '';
    updateReviewStars();
}

function submitDishReview() {
    const name = document.getElementById('review-user-name')?.value.trim();
    const text = document.getElementById('review-text')?.value.trim();
    const rating = reviewRating;
    if (!name) { showToast('Please enter your name'); return; }
    if (rating === 0) { showToast('Please select a rating'); return; }
    if (!text) { showToast('Please write a review'); return; }
    const newReview = {
        id: reviews.length + 1, name, rating, text,
        date: new Date().toISOString().split('T')[0],
        dish: currentDishName
    };
    reviews.unshift(newReview);
    loadDishReviews(currentDishId);
    resetReviewForm();
    showToast('Thank you for your review!');
}

function makeDishCardsClickable() {
    document.querySelectorAll('.dish-card').forEach(card => {
        const clone = card.cloneNode(true);
        card.parentNode.replaceChild(clone, card);
        clone.addEventListener('click', function(e) {
            if (e.target.closest('button') || e.target.closest('a')) return;
            const dishId = parseInt(this.dataset.id);
            const dishName = this.querySelector('h4')?.textContent;
            if (dishId && dishName) openReviewSidebar(dishId, dishName);
        });
    });
}

// Export globals
window.openReviewSidebar = openReviewSidebar;
window.closeReviewSidebar = closeReviewSidebar;
window.toggleReviewSidebar = toggleReviewSidebar;
window.restoreReviewSidebar = restoreReviewSidebar;
window.setReviewRating = setReviewRating;
window.hoverStars = hoverStars;
window.resetStars = resetStars;
window.submitDishReview = submitDishReview;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;
window.handleCartClick = handleCartClick;
window.toggleCart = toggleCart;
window.proceedToCheckout = proceedToCheckout;
window.filterCategory = filterCategory;
window.filterMenu = filterMenu;
window.toggleCategory = toggleCategory;
window.toggleRating = toggleRating;
window.toggleDietary = toggleDietary;
window.updatePriceFilter = updatePriceFilter;
window.sortMenu = sortMenu;
window.clearAllFilters = clearAllFilters;
window.toggleSearch = toggleSearch;
window.toggleMobileFilter = toggleMobileFilter;
window.toggleFavorite = toggleFavorite;
window.logout = logout;
// update 1768192219
// update 1769149825
// update 1770091229
// update 1770187526
// update 1770523250
// update 1770786033
// update 1771906511
