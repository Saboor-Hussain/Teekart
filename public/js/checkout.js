document.addEventListener('DOMContentLoaded', () => {
    loadCheckoutSummary();

    const form = document.getElementById('checkoutForm');
    form.addEventListener('submit', handlePlaceOrder);
});

function loadCheckoutSummary() {
    const cart = getCart();
    const container = document.getElementById('checkout-items');
    const totalEl = document.getElementById('checkout-total');

    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="summary-item">
                <span>${item.name} (${item.size}) x ${item.quantity}</span>
                <span>Rs. ${itemTotal.toFixed(0)}</span>
            </div>
        `;
    }).join('');

    totalEl.textContent = `Rs. ${total.toFixed(0)}`;
}

async function handlePlaceOrder(e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const cart = getCart();

    if (cart.length === 0) return;

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const orderData = {
        customer_name: name,
        customer_email: email,
        address: address,
        total_amount: totalAmount,
        items: cart.map(item => ({
            product_id: item.productId,
            quantity: item.quantity,
            price: item.price,
            size: item.size
        }))
    };

    const btn = document.getElementById('placeOrderBtn');
    const originalText = btn.textContent;
    btn.textContent = 'Processing...';
    btn.disabled = true;

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (!response.ok) throw new Error('Failed to place order');

        const result = await response.json();

        localStorage.removeItem('teekart_cart');


        window.location.href = `order-confirmation.html?id=${result.orderId}`;

    } catch (error) {
        console.error('Order Error:', error);
        alert('Failed to place order. Please try again.');
        btn.textContent = originalText;
        btn.disabled = false;
    }
}
