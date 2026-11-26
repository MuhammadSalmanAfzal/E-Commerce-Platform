# 🛍️ AuraStore - Full-Stack E-Commerce Platform

A production-grade, full-stack E-Commerce web application engineered with modern web standards: **React 18**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express**, **PostgreSQL**, **Prisma ORM**, **JWT Authentication**, and **Docker**.

---

## 🌟 Key Features

### 👤 Customer Experience
* **Authentication & Profiles:** User registration and login with bcrypt password hashing and secure JWT authentication.
* **Product Catalog:** Real-time search by keyword, category filtering, price filtering, and sorting (price low-to-high, high-to-low, newest).
* **Pagination:** Server-side pagination with dynamic page controls.
* **Product Detail Page:** High-resolution product images, stock status indicators, quantity picker, and responsive view.
* **Persistent Cart:** Shopping cart synchronized and stored in the database per user account.
* **Checkout Flow:** Shipping details input, payment method selection (Stripe test mode / mock instant payment), and stock availability checks.
* **Order History:** Complete history of customer purchases with status tracking badges (*Pending, Paid, Shipped, Delivered, Cancelled*).

### 🛡️ Admin Dashboard & Management
* **Analytics Overview:** KPI summary cards for Total Revenue, Total Orders, Total Customers, and Total Products.
* **Order Status Breakdown:** Real-time counts for Pending, Paid, Shipped, and Delivered orders.
* **Inventory Management:** Full CRUD operations for products with image upload support (via Multer), category assignment, price, and stock controls.
* **Order Management:** View all customer orders and update fulfillment status in real-time.
* **Low Stock Alerts:** Automatic warnings for products with 5 or fewer items remaining.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["Client Browser (React + TypeScript + Tailwind)"] -->|HTTP / REST API| Proxy["Nginx / Express Proxy"]
    Proxy -->|REST Endpoints| API["Node.js + Express Backend"]
    
    subgraph Backend Services
        API --> Auth["JWT Auth Middleware & Zod Validation"]
        Auth --> Controllers["Express Controllers (Auth, Product, Cart, Order, Admin)"]
        Controllers --> Prisma["Prisma ORM Client"]
    end
    
    subgraph Data Layer
        Prisma --> DB[("PostgreSQL Database")]
        Controllers --> Uploads[("Local Static Uploads Directory")]
    end
```

---

## 🗄️ Database Schema (Prisma Data Model)

| Table | Key Columns | Description |
| :--- | :--- | :--- |
| **users** | `id`, `name`, `email`, `passwordHash`, `role`, `createdAt` | Supports `CUSTOMER` and `ADMIN` roles |
| **categories** | `id`, `name`, `slug`, `description` | Product groupings (Electronics, Fashion, etc.) |
| **products** | `id`, `title`, `description`, `price`, `stock`, `imageUrl`, `categoryId` | Store items with inventory counts |
| **carts** | `id`, `userId`, `createdAt` | One persistent cart per user |
| **cart_items** | `id`, `cartId`, `productId`, `quantity` | Unique constraint on `[cartId, productId]` |
| **orders** | `id`, `userId`, `total`, `status`, `shippingAddress`, `paymentMethod` | Order status (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |
| **order_items**| `id`, `orderId`, `productId`, `quantity`, `price` | Historical line items with snapshot pricing |

---

## 🔌 REST API Endpoints (15+ Routes)

### Authentication
* `POST /api/auth/register` - Create a new user account (Customer or Admin)
* `POST /api/auth/login` - Authenticate user & receive JWT token
* `GET /api/auth/me` - Retrieve current logged-in user profile & cart

### Products & Categories
* `GET /api/products` - List products with search, category filter, sort, & pagination
* `GET /api/products/:id` - Retrieve single product details
* `POST /api/products` - *(Admin)* Create a new product
* `PUT /api/products/:id` - *(Admin)* Update product details or stock
* `DELETE /api/products/:id` - *(Admin)* Delete a product
* `GET /api/categories` - List all categories with product counts
* `POST /api/categories` - *(Admin)* Create a new category

### Cart (Saved in Database)
* `GET /api/cart` - Get user's cart items and calculated subtotal
* `POST /api/cart/items` - Add product or increment quantity in cart
* `PUT /api/cart/items/:id` - Update quantity of cart item
* `DELETE /api/cart/items/:id` - Remove single item from cart
* `DELETE /api/cart` - Clear user's entire cart

### Orders & Checkout
* `POST /api/orders` - Place new order from cart (validates and decrements stock in a transaction)
* `GET /api/orders` - Retrieve authenticated user's order history
* `GET /api/orders/:id` - Retrieve single order details
* `GET /api/orders/admin/all` - *(Admin)* List all orders across all customers
* `PATCH /api/orders/:id/status` - *(Admin)* Update order status

### Admin Analytics & Media
* `GET /api/admin/stats` - *(Admin)* Sales dashboard KPIs, order matrix, low stock alerts
* `POST /api/upload` - *(Admin)* Upload product image via Multer

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@ecommerce.com` | `AdminPassword123!` |
| **Customer** | `customer@ecommerce.com` | `CustomerPassword123!` |

*(Both accounts can also be quickly filled on the login page via one-click demo buttons).*

---

## 🚀 Getting Started Locally

### Prerequisites
* **Node.js** v18+ (tested on v24)
* **npm** v9+
* **PostgreSQL** (or Docker)

### 1. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Configure your PostgreSQL connection string in .env:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecommerce_db?schema=public"

# Generate Prisma Client & Run Migrations
npx prisma generate
npx prisma db push

# Seed Initial Products, Categories & Users
npx tsx prisma/seed.ts

# Start Development Server
npm run dev
# Backend runs at http://localhost:5000
```

### 2. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

---

## 🧪 Running Automated Tests

The backend includes a comprehensive 15-test integration suite built with **Jest** and **Supertest** covering authentication, product queries, cart mutations, order creation, and role authorization guards.

```bash
cd backend
npm test
```

Expected output:
```text
PASS tests/api.test.ts
  E-Commerce Platform REST API Test Suite
    √ 1. GET /api/health should return 200 OK
    √ 2. POST /api/auth/register should register a new customer
    √ 3. POST /api/auth/register should reject already registered email
    √ 4. POST /api/auth/login should log in with valid credentials
    √ 5. POST /api/auth/login should fail with invalid credentials
    √ 6. GET /api/auth/me should reject request without token
    √ 7. GET /api/auth/me should return user profile with valid token
    √ 8. GET /api/products should return product list with pagination
    √ 9. GET /api/products/:id should return single product details
    √ 10. GET /api/products/:id should return 404 for non-existent product
    √ 11. POST /api/products should be forbidden for regular customer
    √ 12. POST /api/products should allow admin to create product
    √ 13. GET /api/cart should retrieve user cart
    √ 14. POST /api/cart/items should add an item to the cart
    √ 15. GET /api/admin/stats should return 403 for customer

Test Suites: 1 passed, 1 total
Tests:       15 passed, 15 total
```

---

## 🐳 Docker Deployment

The entire stack (PostgreSQL, Express API, React frontend served via Nginx) can be spun up in one command:

```bash
docker compose up --build
```

* **Frontend:** `http://localhost:3000`
* **Backend API:** `http://localhost:5000`
* **PostgreSQL:** Port `5432`

To shut down:
```bash
docker compose down -v
```

---

## 🌐 Production Deployment Guide

* **Frontend (Vercel / Netlify):** Deploy the `/frontend` directory. Set `VITE_API_URL` to your production backend URL.
* **Backend (Render / Railway):** Deploy the `/backend` directory as a Web Service. Set environment variables `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL`.
* **Database (Supabase / Neon / Render PostgreSQL):** Provision a managed PostgreSQL instance and supply the connection string as `DATABASE_URL`.

---

## 💼 CV Highlights

* **Built a full-stack store** with product catalog, database-persisted shopping cart, checkout flow, and customer order history using 15+ RESTful APIs.
* **Implemented JWT authentication** and a role-based administrator dashboard for inventory management, sales metrics, and real-time order status fulfillment.
* **Engineered containerized deployment** using Docker and Docker Compose with PostgreSQL, automated database seeding, and 15 Jest/Supertest integration tests.
