# TeeKart - Premium E-Commerce Platform

TeeKart is a modern, full-stack e-commerce application designed for selling premium apparel. It features a sleek, responsive user interface, a robust RESTful API backend, and a secure admin panel for managing products and orders.

![TeeKart Architecture](public/images/architecture.png)

## 🚀 Features

### Customer Features
- **Modern User Interface**: Responsive design with glassmorphism, floating navbar, and smooth animations.
- **Product Browsing**: Filter by category, view "New Arrivals", and explore detailed product pages.
- **Shopping Cart**: Fully functional cart with persistent state (LocalStorage + Backend sync).
- **Checkout Flow**: Seamless checkout experience with order summary and validation.
- **Order Tracking**: Order confirmation page with real-time status (Pending Approval).

### Admin Features
- **Secure Dashboard**: Protected admin area with authentication.
- **Product Management**: Add, edit, and delete products (with image support).
- **Category Management**: Create and manage product categories dynamically.
- **Order Management**: View customer orders and manage their status.

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Custom Variables, Flex/Grid), JavaScript (ES6+), FontAwesome.
- **Backend**: Node.js, Express.js.
- **Database**: SQLite (Relational Data Persistence).
- **API**: RESTful Architecture.

## 📂 Project Structure

A detailed overview of the project's file organization:

```
Teekart/
├── database/
│   └── teekart.db          # SQLite Database file
├── public/                 # Static Frontend Files
│   ├── admin/              # Admin Panel
│   │   ├── index.html      # Dashboard Overview
│   │   ├── products.html   # Product Management
│   │   ├── orders.html     # Order Management
│   │   └── categories.html # Category Management
│   ├── css/
│   │   └── style.css       # Global Stylesheet (Variables, Components, Layout)
│   ├── images/             # Assets
│   │   ├── logo.png        # Brand Logo
│   │   └── architecture.png# System Diagram
│   ├── js/
│   │   ├── script.js       # Main Storefront Logic (Products, Navigation)
│   │   ├── cart.js         # Cart State Management
│   │   ├── checkout.js     # Checkout Form Handling
│   │   ├── details.js      # Single Product Page Logic
│   │   ├── admin.js        # Admin Authentication & Utilities
│   │   └── confirmation.js # Order Success Page Logic
│   ├── index.html          # Homepage
│   ├── products.html       # Shop / All Products Page
│   ├── product-details.html# Single Product View
│   ├── cart.html           # Shopping Cart Page
│   ├── checkout.html       # Checkout Page
│   ├── login.html          # Admin Login
│   ├── new-arrivals.html   # New Products Page
│   └── collections.html    # Category List Page
├── node_modules/           # Dependencies
├── server.js               # Main Backend Server (API Routes, DB Connection)
├── package.json            # Project Manifest & Scripts
└── README.md               # Project Documentation
```

## ⚙️ Setup & Installation

1.  **Prerequisites**: Ensure you have Node.js installed.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Start the Server**:
    ```bash
    node server.js
    ```
4.  **Access the App**:
    - Storefront: `http://localhost:3000`
    - Admin Panel: `http://localhost:3000/login.html` (Credentials: `admin`/`admin123`)


## 🗄️ Database Schema (DBMS Architecture)

The project uses **SQLite**, a relational database management system. The schema is normalized to ensure data integrity and efficient querying.

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    PRODUCTS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : includes
    CATEGORIES ||--|{ PRODUCTS : classifies

    PRODUCTS {
        INTEGER id PK
        TEXT name
        TEXT category
        REAL price
        TEXT image
        TEXT description
        INTEGER stock
        DATETIME created_at
    }

    ORDERS {
        INTEGER id PK
        TEXT customer_name
        TEXT customer_email
        TEXT address
        REAL total_amount
        TEXT status "default: pending"
        DATETIME created_at
    }

    ORDER_ITEMS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        INTEGER quantity
        REAL price
        TEXT size
    }

    CATEGORIES {
        INTEGER id PK
        TEXT name
        TEXT description
    }
```

### Table Details

#### 1. Products Table (`products`)
Stores inventory data including pricing, stock levels, and descriptive metadata.
- **Primary Key**: `id`
- **Attributes**: `name`, `category`, `price`, `image`, `description`, `stock`, `created_at`.

#### 2. Orders Table (`orders`)
Records transaction headers involving customer details and total value.
- **Primary Key**: `id`
- **Attributes**: `customer_name`, `customer_email`, `address`, `total_amount`, `status` (PENDING, APPROVED, REJECTED), `created_at`.

#### 3. Order Items Table (`order_items`)
Resolves the Many-to-Many relationship between Orders and Products. Stores the specific snapshot of price/quantity at time of purchase.
- **Primary Key**: `id`
- **Foreign Keys**: `order_id` (refs Orders), `product_id` (refs Products).
- **Attributes**: `quantity`, `price`, `size`.

#### 4. Categories Table (`categories`)
Manages product classifications dynamically.
- **Primary Key**: `id`
- **Attributes**: `name`, `description`.

## 📡 API Reference


The backend provides a REST API at `/api/`:

-   **GET /api/products**: List all products. /?category=Name filters by category.
-   **GET /api/products/:id**: Get single product details.
-   **POST /api/products**: Create a new product (Admin).
-   **PUT /api/products/:id**: Update a product (Admin).
-   **DELETE /api/products/:id**: Delete a product (Admin).
-   **POST /api/orders**: Place a new order.
-   **GET /api/orders**: List all orders (Admin).
-   **GET /api/categories**: List all categories.

## 📝 License

This project is created for educational purposes.
