const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const dbPath = path.join(__dirname, 'database', 'teekart.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA foreign_keys = ON', (err) => {
            if (err) console.error("Error enabling foreign keys:", err.message);
            else initializeDatabase();
        });
    }
});

function initializeDatabase() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT,
            price REAL,
            image TEXT,
            description TEXT,
            stock INTEGER
        )`, (err) => {
            if (err) console.error("Error creating products table:", err.message);
            else {
                console.log("Products table ready.");
                db.get("SELECT count(*) as count FROM products", [], (err, row) => {
                    if (err) return;
                    if (row.count === 0) {
                        console.log("Seeding initial products...");
                        const initialProducts = [
                            { name: "Essential White Tee", category: "Basics", price: 1500, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "The perfect white t-shirt. Made from 100% organic cotton.", stock: 50 },
                            { name: "Midnight Black Tee", category: "Premium", price: 1800, image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "Sleek, mysterious, and undeniably cool. Fade-resistant.", stock: 35 },
                            { name: "Urban Navy Tee", category: "Streetwear", price: 1650, image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "A versatile navy blue that pairs with everything.", stock: 42 },
                            { name: "Forest Green Tee", category: "Nature", price: 1650, image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "Inspired by the outdoors. Soft touch.", stock: 20 },
                            { name: "Sunset Orange Tee", category: "Summer", price: 1450, image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "Brighten up your wardrobe. Lightweight.", stock: 15 },
                            { name: "Heather Grey Tee", category: "Basics", price: 1500, image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80", description: "A classic heather grey tee. Soft blend.", stock: 60 }
                        ];
                        const stmt = db.prepare("INSERT INTO products (name, category, price, image, description, stock) VALUES (?, ?, ?, ?, ?, ?)");
                        initialProducts.forEach(p => {
                            stmt.run(p.name, p.category, p.price, p.image, p.description, p.stock);
                        });
                        stmt.finalize();
                        console.log("Seeding complete.");
                    }
                });
            }

            db.all("PRAGMA table_info(products)", (err, columns) => {
                if (!err) {
                    const hasCreatedAt = columns.some(c => c.name === 'created_at');
                    if (!hasCreatedAt) {
                        db.run("ALTER TABLE products ADD COLUMN created_at DATETIME", (err) => {
                            if (err) console.error("Error adding created_at:", err.message);
                            else {
                                console.log("Added created_at column to products.");
                                db.run("UPDATE products SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL");
                            }
                        });
                    }
                }
            });
        });

        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT,
            customer_email TEXT,
            address TEXT,
            total_amount REAL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) console.error("Error creating orders table:", err.message);
            else console.log("Orders table ready.");
        });

        db.run(`CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            size TEXT,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(id)
        )`, (err) => {
            if (err) console.error("Error creating order_items table:", err.message);
            else console.log("Order items table ready.");
        });

        db.run(`CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            description TEXT
        )`, (err) => {
            if (err) console.error("Error creating categories table:", err.message);
            else {
                console.log("Categories table ready.");
                // Seed Default Categories
                db.get("SELECT count(*) as count FROM categories", [], (err, row) => {
                    if (err) return;
                    if (row.count === 0) {
                        const cats = ["Basics", "Premium", "Streetwear", "Nature", "Summer"];
                        const stmt = db.prepare("INSERT INTO categories (name) VALUES (?)");
                        cats.forEach(c => stmt.run(c));
                        stmt.finalize();
                    }
                });
            }
        });
    });
}

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API ROUTES ---

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // Hardcoded for demo
    if (username === 'admin' && password === 'admin123') {
        res.json({ token: 'mock-admin-token-12345' });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

app.get('/api/stats', (req, res) => {
    db.serialize(() => {
        let stats = {};
        db.get("SELECT count(*) as count FROM products", (err, row) => {
            stats.products = row ? row.count : 0;
            db.get("SELECT count(*) as count, sum(total_amount) as revenue FROM orders", (err, row) => {
                stats.orders = row ? row.count : 0;
                stats.revenue = row ? (row.revenue || 0) : 0;
                res.json(stats);
            });
        });
    });
});


app.get('/api/categories', (req, res) => {
    db.all("SELECT * FROM categories", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/categories', (req, res) => {
    const { name, description } = req.body;
    db.run("INSERT INTO categories (name, description) VALUES (?, ?)", [name, description], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, message: "Category created" });
    });
});

app.delete('/api/categories/:id', (req, res) => {
    db.run("DELETE FROM categories WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Category deleted" });
    });
});

// 1. PRODUCTS API

app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/products/:id', (req, res) => {
    const id = req.params.id;
    db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row);
    });
});

app.post('/api/products', (req, res) => {
    const { name, category, price, image, description, stock } = req.body;
    const sql = `INSERT INTO products (name, category, price, image, description, stock) VALUES (?, ?, ?, ?, ?, ?)`;
    const params = [name, category, price, image, description, stock];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "Product added successfully",
            id: this.lastID
        });
    });
});

app.put('/api/products/:id', (req, res) => {
    const { name, category, price, image, description, stock } = req.body;
    const sql = `UPDATE products SET name = ?, category = ?, price = ?, image = ?, description = ?, stock = ? WHERE id = ?`;
    const params = [name, category, price, image, description, stock, req.params.id];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "Product updated successfully" });
    });
});

app.delete('/api/products/:id', (req, res) => {
    const sql = "DELETE FROM products WHERE id = ?";
    db.run(sql, req.params.id, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "Product deleted successfully" });
    });
});

// 2. ORDERS API

app.post('/api/orders', (req, res) => {
    const { customer_name, customer_email, address, total_amount, items } = req.body;

    if (!items || items.length === 0) {
        res.status(400).json({ error: "Order must contain items" });
        return;
    }

    db.serialize(() => {
        // 1. Create Order
        db.run(`INSERT INTO orders (customer_name, customer_email, address, total_amount) VALUES (?, ?, ?, ?)`,
            [customer_name, customer_email, address, total_amount],
            function (err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }

                const orderId = this.lastID;
                const stmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price, size) VALUES (?, ?, ?, ?, ?)`);

                // 2. Insert Items
                items.forEach(item => {
                    stmt.run(orderId, item.product_id, item.quantity, item.price, item.size);
                });

                stmt.finalize((err) => {
                    if (err) {
                        res.status(500).json({ error: "Error saving order items" });
                    } else {
                        res.json({
                            message: "Order placed successfully",
                            orderId: orderId
                        });
                    }
                });
            }
        );
    });
});

app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT orders.*, 
        json_group_array(json_object('product_id', order_items.product_id, 'quantity', order_items.quantity, 'size', order_items.size)) as items
        FROM orders
        LEFT JOIN order_items ON orders.id = order_items.order_id
        GROUP BY orders.id
        ORDER BY created_at DESC
    `;


    const simpleSql = "SELECT * FROM orders ORDER BY created_at DESC";

    db.all(simpleSql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/orders/:id', (req, res) => {
    const orderId = req.params.id;
    const sqlOrder = "SELECT * FROM orders WHERE id = ?";
    const sqlItems = `
        SELECT order_items.*, products.name, products.image 
        FROM order_items 
        LEFT JOIN products ON order_items.product_id = products.id 
        WHERE order_items.order_id = ?
    `;

    db.get(sqlOrder, [orderId], (err, order) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!order) {
            res.status(404).json({ error: "Order not found" });
            return;
        }

        db.all(sqlItems, [orderId], (err, items) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            order.items = items;
            res.json(order);
        });
    });
});

app.put('/api/orders/:id/status', (req, res) => {
    const { status } = req.body;
    db.run("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: "Order status updated" });
    });
});


app.get('/api/test', (req, res) => {
    res.json({ message: "Server is running!" });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Closed the database connection.');
        process.exit(0);
    });
});
