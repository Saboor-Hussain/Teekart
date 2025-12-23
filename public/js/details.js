document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        window.location.href = 'products.html';
        return;
    }

    let product = null;

    try {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error("Product not found");
        product = await response.json();
    } catch (e) {
        document.querySelector('.product-detail-container').innerHTML = '<h2>Product not found</h2>';
        return;
    }

    document.title = `${product.name} - TeeKart`;
    document.getElementById('detailImage').src = product.image;
    document.getElementById('detailImage').alt = product.name;
    document.getElementById('detailCategory').textContent = product.category || 'T-Shirt';
    document.getElementById('detailName').textContent = product.name;
    document.getElementById('detailPrice').textContent = `Rs. ${parseFloat(product.price).toFixed(0)}`;
    document.getElementById('detailDescription').textContent = product.description || "No description available for this product.";

    const sizeM = document.getElementById('size-m');
    if (sizeM) sizeM.checked = true;

    const addToCartBtn = document.getElementById('addToCartBtn');
    addToCartBtn.addEventListener('click', () => {
        const selectedSize = document.querySelector('input[name="size"]:checked');

        if (!selectedSize) {
            alert("Please select a size.");
            return;
        }

        addToCart(product, selectedSize.value, 1);
        showToast(`Added ${product.name} (Size: ${selectedSize.value}) to cart!`);
    });
});

function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}
