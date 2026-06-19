import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
    apiKey: "AIzaSyCFbomweMfZ2ACXQ7iD5Ns324iVQ-_RXEk",
    authDomain: "final-assaiment.firebaseapp.com",
    projectId: "final-assaiment",
    storageBucket: "final-assaiment.firebasestorage.app",
    messagingSenderId: "447111377605",
    appId: "1:447111377605:web:6933f2b16be25bffc136ac",
    measurementId: "G-YWNV0YN8B"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// --- SEEDED DATA: 8 PREMIUM INDEPENDENT CARDS ---
const PRODUCTS_DATA = [
    { id: 1, title: "Minimal Knit Lounge Sweater", price: 120.00, category: "Apparel", image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop" },
    { id: 2, title: "Suede Silhouette Chelsea Boot", price: 240.00, category: "Footwear", image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=600&auto=format&fit=crop" },
    { id: 3, title: "Trapezoid Ceramic Plant Vessel", price: 45.00, category: "Home", image: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?q=80&w=600&auto=format&fit=crop" },
    { id: 4, title: "Core Acetate Matte Sunglasses", price: 85.00, category: "Accessories", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=600&auto=format&fit=crop" },
    { id: 5, title: "Organic Ribbed Linen Trousers", price: 110.00, category: "Apparel", image: "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?q=80&w=600&auto=format&fit=crop" },
    { id: 6, title: "Structured Leather Studio Tote", price: 310.00, category: "Accessories", image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop" },
    { id: 7, title: "Solid Oak Arch Desk Mirror", price: 95.00, category: "Home", image: "https://images.unsplash.com/photo-1617103996702-96ff29b1c467?q=80&w=600&auto=format&fit=crop" },
    { id: 8, title: "Raw Canvas Cross-Over Sandal", price: 135.00, category: "Footwear", image: "https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?q=80&w=600&auto=format&fit=crop" }
];

let userCart = [];

// DOM Query Targets
const productContainer = document.getElementById('productContainer');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const cartTrigger = document.getElementById('cartTrigger');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartPanel = document.getElementById('cartPanel');
const closeCart = document.getElementById('closeCart');
const cartItemsWrapper = document.getElementById('cartItemsWrapper');
const cartTotal = document.getElementById('cartTotal');
const cartBadge = document.getElementById('cartBadge');

const authBtn = document.getElementById('authBtn');
const userProfile = document.getElementById('userProfile');
const userGreeting = document.getElementById('userGreeting');
const logoutBtn = document.getElementById('logoutBtn');
const authModal = document.getElementById('authModal');
const closeAuth = document.getElementById('closeAuth');
const loginFormState = document.getElementById('loginFormState');
const signupFormState = document.getElementById('signupFormState');

// Render Function
function renderProductGrid(items) {
    productContainer.innerHTML = '';
    
    if (items.length === 0) {
        productContainer.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }
    
    productContainer.classList.remove('hidden');
    emptyState.classList.add('hidden');

    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = "group relative flex flex-col justify-between rounded-2xl bg-white p-3.5 border border-zinc-100 shadow-xs hover:shadow-md transition-all duration-500 transform hover:-translate-y-1";
        card.style.animationDelay = `${index * 0.05}s`;

        card.innerHTML = `
            <div class="relative overflow-hidden aspect-[3/4] rounded-xl bg-zinc-50">
                <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 ease-out">
                <button data-id="${item.id}" class="add-to-cart-action absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm text-zinc-900 text-[11px] font-medium px-4 py-2.5 rounded-xl shadow-xs opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-zinc-900 hover:text-white">
                    Add to Cart
                </button>
            </div>
            <div class="pt-4 pb-1 px-1 flex justify-between items-start">
                <div>
                    <span class="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">${item.category}</span>
                    <h3 class="text-xs font-medium text-zinc-800 mt-0.5 line-clamp-1">${item.title}</h3>
                </div>
                <p class="text-xs font-medium text-zinc-900">$${item.price.toFixed(2)}</p>
            </div>
        `;
        productContainer.appendChild(card);
    });

    document.querySelectorAll('.add-to-cart-action').forEach(button => {
        button.addEventListener('click', (e) => {
            handleAddToCart(parseInt(e.target.getAttribute('data-id')));
        });
    });
}

// Live Search Engine
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    const matches = PRODUCTS_DATA.filter(p => p.title.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
    renderProductGrid(matches);
});

// Cart Controls
const toggleCartDrawer = (open) => {
    if (open) {
        cartDrawer.classList.remove('pointer-events-none');
        cartBackdrop.classList.replace('opacity-0', 'opacity-100');
        cartPanel.classList.replace('translate-x-full', 'translate-x-0');
    } else {
        cartDrawer.classList.add('pointer-events-none');
        cartBackdrop.classList.replace('opacity-100', 'opacity-0');
        cartPanel.classList.replace('translate-x-0', 'translate-x-full');
    }
};

cartTrigger.addEventListener('click', () => toggleCartDrawer(true));
closeCart.addEventListener('click', () => toggleCartDrawer(false));
cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));

function handleAddToCart(id) {
    const matchedItem = PRODUCTS_DATA.find(p => p.id === id);
    const cartIndex = userCart.findIndex(item => item.id === id);

    if (cartIndex > -1) {
        userCart[cartIndex].quantity += 1;
    } else {
        userCart.push({ ...matchedItem, quantity: 1 });
    }
    syncCartUI();
    toggleCartDrawer(true);
}

function syncCartUI() {
    cartItemsWrapper.innerHTML = '';
    let combinedTotal = 0;
    let badgeCount = 0;

    userCart.forEach(item => {
        combinedTotal += (item.price * item.quantity);
        badgeCount += item.quantity;

        const row = document.createElement('div');
        row.className = "flex items-center space-x-4 border-b border-zinc-100 pb-5";
        row.innerHTML = `
            <img src="${item.image}" class="w-14 h-18 object-cover rounded-xl bg-zinc-50">
            <div class="flex-1">
                <h4 class="text-xs font-medium text-zinc-800 line-clamp-1">${item.title}</h4>
                <p class="text-xs text-zinc-400 mt-1">$${item.price.toFixed(2)}</p>
                <div class="flex items-center space-x-2 mt-2">
                    <button class="qty-control text-zinc-400 hover:text-zinc-900 font-bold px-2 py-0.5 bg-zinc-50 rounded-lg text-xs minus-btn" data-id="${item.id}">-</button>
                    <span class="text-xs font-medium text-zinc-700 w-4 text-center">${item.quantity}</span>
                    <button class="qty-control text-zinc-400 hover:text-zinc-900 font-bold px-2 py-0.5 bg-zinc-50 rounded-lg text-xs plus-btn" data-id="${item.id}">+</button>
                </div>
            </div>
        `;
        cartItemsWrapper.appendChild(row);
    });

    cartTotal.innerText = `$${combinedTotal.toFixed(2)}`;

    if (badgeCount > 0) {
        cartBadge.innerText = badgeCount;
        cartBadge.classList.replace('scale-0', 'scale-100');
    } else {
        cartBadge.classList.replace('scale-100', 'scale-0');
        cartItemsWrapper.innerHTML = `<p class="text-xs text-zinc-400 text-center py-16">Your selection is empty.</p>`;
    }

    document.querySelectorAll('.minus-btn').forEach(b => b.addEventListener('click', () => alterQty(parseInt(b.getAttribute('data-id')), -1)));
    document.querySelectorAll('.plus-btn').forEach(b => b.addEventListener('click', () => alterQty(parseInt(b.getAttribute('data-id')), 1)));
}

function alterQty(id, delta) {
    const idx = userCart.findIndex(item => item.id === id);
    if (idx === -1) return;
    userCart[idx].quantity += delta;
    if (userCart[idx].quantity <= 0) userCart.splice(idx, 1);
    syncCartUI();
}

// Auth UI Controls
const toggleAuthModal = (display) => {
    const modalInner = authModal.querySelector('.max-w-3xl');
    if (display) {
        authModal.classList.remove('hidden');
        setTimeout(() => {
            authModal.classList.replace('opacity-0', 'opacity-100');
            modalInner.classList.replace('scale-95', 'scale-100');
        }, 10);
    } else {
        authModal.classList.replace('opacity-100', 'opacity-0');
        modalInner.classList.replace('scale-100', 'scale-95');
        setTimeout(() => authModal.classList.add('hidden'), 300);
    }
};

authBtn.addEventListener('click', () => toggleAuthModal(true));
closeAuth.addEventListener('click', () => toggleAuthModal(false));
document.getElementById('switchToSignup').addEventListener('click', () => { loginFormState.classList.add('hidden'); signupFormState.classList.remove('hidden'); });
document.getElementById('switchToLogin').addEventListener('click', () => { signupFormState.classList.add('hidden'); loginFormState.classList.remove('hidden'); });

const mapHumanErrors = (code) => {
    switch (code) {
        case 'auth/invalid-email': return "That doesn't look like a valid email address. Mind checking it for typos?";
        case 'auth/wrong-password': return "Hmm, those details don't seem to match our records.";
        case 'auth/weak-password': return "Let's build a stronger shield! Try using at least 6 characters.";
        default: return "Oops! Something shifted unexpectedly. Let's try once more.";
    }
};

// Form Actions
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mail = document.getElementById('signupEmail').value;
    const pass = document.getElementById('signupPassword').value;
    const err = document.getElementById('signupError');
    try {
        await createUserWithEmailAndPassword(auth, mail, pass);
        toggleAuthModal(false);
    } catch (k) { err.innerText = mapHumanErrors(k.code); err.classList.remove('hidden'); }
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mail = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPassword').value;
    const err = document.getElementById('loginError');
    try {
        await signInWithEmailAndPassword(auth, mail, pass);
        toggleAuthModal(false);
    } catch (k) { err.innerText = mapHumanErrors(k.code); err.classList.remove('hidden'); }
});

logoutBtn.addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, (user) => {
    if (user) {
        authBtn.classList.add('hidden');
        userProfile.classList.replace('hidden', 'flex');
        userGreeting.innerText = `Hi, ${user.email.split('@')[0]}`;
    } else {
        authBtn.classList.remove('hidden');
        userProfile.classList.replace('flex', 'hidden');
    }
});

document.addEventListener('DOMContentLoaded', () => renderProductGrid(PRODUCTS_DATA));