// DOM Elements
const productGrid = document.querySelector('.products-grid');

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch products');

        const allProducts = await response.json();
        let productsToDisplay = allProducts;

        if (window.location.pathname.includes('new-arrivals.html')) {
            const today = new Date().toDateString();
            productsToDisplay = allProducts.filter(p => {
                if (!p.created_at) return true;
                return new Date(p.created_at).toDateString() === today;
            });
        }
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            productsToDisplay = productsToDisplay.filter(p => p.category === categoryParam);
        }

        if (document.getElementById('featured-products')) {
            renderProducts(productsToDisplay.slice(0, 4), 'featured-products');
        }

        const shopGrid = document.querySelector('.products-grid');
        if (shopGrid && !document.getElementById('featured-products')) {
            renderProductsToElement(productsToDisplay, shopGrid);
        }

    } catch (error) {
        console.error("Error loading products:", error);
        const grid = document.querySelector('.products-grid') || document.getElementById('featured-products');
        if (grid) grid.innerHTML = '<p style="text-align:center; width:100%;">Failed to load products. Please try again later.</p>';
    }
}

function renderProducts(productsToRender, containerId) {
    const container = document.getElementById(containerId);
    if (container) renderProductsToElement(productsToRender, container);
}

function renderProductsToElement(productsToRender, element) {
    if (productsToRender.length === 0) {
        element.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No products found.</p>';
        return;
    }

    element.innerHTML = productsToRender.map(product => `
        <div class="product-card">
            <div class="product-image-wrapper">
                <a href="product-details.html?id=${product.id}" style="display: block; width: 100%; height: 100%;">
                    <img src="${product.image}" alt="${product.name}" class="product-image">
                </a>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category || 'T-Shirt'}</span>
                <a href="product-details.html?id=${product.id}">
                    <h3 class="product-title">${product.name}</h3>
                </a>
                
                <div class="product-size">
                    <select id="size-${product.id}">
                        <option value="">Select Size</option>
                        <option value="S">Small</option>
                        <option value="M">Medium</option>
                        <option value="L">Large</option>
                        <option value="XL">X-Large</option>
                    </select>
                </div>

                <div class="product-footer">
                    <span class="product-price">Rs. ${parseFloat(product.price).toFixed(0)}</span>
                    <button class="btn-add" onclick="handleAddToCart(${product.id})" title="Add to Cart">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function handleAddToCart(productId) {
    const sizeSelect = document.getElementById(`size-${productId}`);

    if (!sizeSelect || sizeSelect.value === "") {
        alert("Please select a size first.");
        if (sizeSelect) sizeSelect.focus();
        return;
    }

    const selectedSize = sizeSelect.value;

    try {
        const response = await fetch(`/api/products/${productId}`);
        const product = await response.json();

        if (product) {
            if (product.stock > 0) {
                addToCart(product, selectedSize, 1);
                alert(`Added ${product.name} (Size: ${selectedSize}) to cart!`);
            } else {
                alert(`Sorry, ${product.name} is out of stock.`);
            }
        }
    } catch (e) {
        console.error("Error adding to cart:", e);
    }
}
