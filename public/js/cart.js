const CART_KEY = 'teekart_cart';

function getCart() {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function addToCart(product, size, quantity = 1) {
    let cart = getCart();
    const existingItem = cart.find(item => item.productId === product.id && item.size === size);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            cartId: Date.now().toString(),
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size,
            quantity: quantity
        });
    }

    saveCart(cart);

    updateCartCount();
    try {
        if (window.location.pathname.includes('cart.html')) {
            renderCart();
        }
    } catch (e) { }

    return true;
}

function removeFromCart(cartId) {
    let cart = getCart();
    cart = cart.filter(item => item.cartId !== cartId);
    saveCart(cart);
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    }
}

function updateQuantity(cartId, newQuantity) {
    let cart = getCart();
    const item = cart.find(i => i.cartId === cartId);
    if (item) {
        item.quantity = parseInt(newQuantity);
        if (item.quantity <= 0) {
            removeFromCart(cartId);
            return;
        }
        saveCart(cart);
        if (window.location.pathname.includes('cart.html')) {
            renderCart();
        }
    }
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cart-count');
    if (badge) {
        badge.textContent = count;

        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', updateCartCount);
