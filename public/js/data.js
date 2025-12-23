const STORAGE_KEY = 'teekart_products';

const initialProducts = [
    {
        id: 1,
        name: "Essential White Tee",
        category: "Basics",
        price: 29.99,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "The perfect white t-shirt. Made from 100% organic cotton, this tee offers breathable comfort and a tailored fit that looks great on everyone.",
        stock: 50
    },
    {
        id: 2,
        name: "Midnight Black Tee",
        category: "Premium",
        price: 34.99,
        image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Sleek, mysterious, and undeniably cool. Our Midnight Black Tee is dyed with fade-resistant pigments to keep it looking new wash after wash.",
        stock: 35
    },
    {
        id: 3,
        name: "Urban Navy Tee",
        category: "Streetwear",
        price: 32.99,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "A versatile navy blue that pairs with everything. Features a reinforced collar and double-stitched hems for durability.",
        stock: 42
    },
    {
        id: 4,
        name: "Forest Green Tee",
        category: "Nature",
        price: 32.99,
        image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Inspired by the outdoors. This deep green tee is soft to the touch and perfect for your next adventure.",
        stock: 20
    },
    {
        id: 5,
        name: "Sunset Orange Tee",
        category: "Summer",
        price: 28.99,
        image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Brighten up your wardrobe with this vibrant orange tee. Lightweight fabric makes it ideal for warm weather.",
        stock: 15
    },
    {
        id: 6,
        name: "Heather Grey Tee",
        category: "Basics",
        price: 29.99,
        image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "A classic heather grey tee that belongs in every closet. Soft blend fabric for ultimate comfort.",
        stock: 60
    }
];

function initData() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        console.log('Initializing local storage with default products...');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
    }
}

function getProducts() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

initData();
