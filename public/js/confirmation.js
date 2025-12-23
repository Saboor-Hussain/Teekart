document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');

    if (!orderId) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await fetch(`/api/orders/${orderId}`);
        if (!response.ok) throw new Error('Order not found');

        const order = await response.json();

        document.getElementById('loading').style.display = 'none';
        document.getElementById('confirmation-content').style.display = 'block';

        document.getElementById('customer-name').textContent = order.customer_name;
        document.getElementById('order-id').textContent = `#${order.id}`;
        document.getElementById('order-total').textContent = `Rs. ${parseFloat(order.total_amount).toFixed(0)}`;

        const list = document.getElementById('order-items-list');
        list.innerHTML = order.items.map(item => `
            <li style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <span>${item.name} (${item.size}) x ${item.quantity}</span>
                <span>Rs. ${(item.price * item.quantity).toFixed(0)}</span>
            </li>
        `).join('');

    } catch (error) {
        console.error(error);
        document.getElementById('loading').innerHTML = '<p>Error loading order details.</p>';
    }
});
