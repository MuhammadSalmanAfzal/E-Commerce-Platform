# 🛍️ AuraStore - Full-Stack E-Commerce Platform

A production-grade, full-stack E-Commerce web application engineered with modern web standards: **React 18**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express**, **PostgreSQL (Neon)**, **Prisma ORM**, **JWT Authentication**, **Docker**, and **Vercel**.

### 🌐 Live Deployment
* **Frontend (Storefront):** https://aurastore-frontend.vercel.app
* **Backend API:** https://aurastore-backend-fawn.vercel.app/api/health

---

## 🌟 Key Features

### 👤 Customer Experience & Security
* **Authentication & Session Security:** Customer-only registration with bcrypt password hashing, strong password enforcement (8+ characters, uppercase, number, special symbol), and single-active-session JWT verification (logging in from a new browser invalidates previous sessions).
* **Password Reset:** Self-service forgot/reset password flow exclusively for customer accounts.
* **Product Catalog:** Real-time search by keyword, category filtering, price filtering, and sorting (price low-to-high, high-to-low, newest).
* **Pagination:** Server-side pagination with dynamic page controls.
* **Product Detail Page:** High-resolution product images, stock status indicators, quantity picker, and responsive view.
* **Persistent Cart:** Shopping cart synchronized and stored in the database per customer account.
* **Checkout Flow:** Shipping details input, payment method selection (Stripe test mode / Cash on Delivery), and atomic stock availability checks.
* **Order History:** Complete history of customer purchases with status tracking badges (*Pending, Paid, Shipped, Delivered, Cancelled*).

### 🛡️ Admin Dashboard & Management
* **Role Isolation:** Admin accounts use pre-seeded credentials only (no public admin registration) and are restricted strictly to store management (blocked from cart/checkout).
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
| **users** | `id`, `name`, `email`, `passwordHash`, `role`, `activeSessionId`, `createdAt` | Supports `CUSTOMER` and `ADMIN` roles with single-session tracking |
| **categories** | `id`, `name`, `slug`, `description` | Product groupings (Electronics, Fashion, etc.) |
| **products** | `id`, `title`, `description`, `price`, `stock`, `imageUrl`, `categoryId` | Store items with inventory counts |
| **carts** | `id`, `userId`, `createdAt` | One persistent cart per user |
| **cart_items** | `id`, `cartId`, `productId`, `quantity` | Unique constraint on `[cartId, productId]` |
| **orders** | `id`, `userId`, `total`, `status`, `shippingAddress`, `paymentMethod` | Order status (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |
| **order_items**| `id`, `orderId`, `productId`, `quantity`, `price` | Historical line items with snapshot pricing |

---

## 🔌 REST API Endpoints (15+ Routes)

### Authentication
* `POST /api/auth/register` - Register a new customer account (with strong password validation)
* `POST /api/auth/login` - Authenticate user, rotate active session, & receive JWT token
* `POST /api/auth/logout` - Invalidate current active session
* `POST /api/auth/forgot-password` - Generate password reset token *(Customer only)*
* `POST /api/auth/reset-password` - Reset customer password with valid reset token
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

## 🔑 Account Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | Configured via `ADMIN_EMAIL` in `.env` | Configured via `ADMIN_PASSWORD` in `.env` |
| **Customer (Demo)** | `customer@ecommerce.com` | `CustomerPassword123!` |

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

The backend includes a comprehensive **21-test** integration suite built with **Jest** and **Supertest** covering authentication, single-session enforcement, password strength & reset flows, product queries, cart mutations, order creation, and role authorization guards.

```bash
cd backend
npm test
```

Expected output:
```text
Test Suites: 1 passed, 1 total
Tests:       21 passed, 21 total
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

## 🌐 Production Deployment (Vercel + Neon)

* **Frontend (Vercel):** Deploy the `/frontend` directory (`frontend/vercel.json` handles SPA routing). Set `VITE_API_URL` to your backend API URL (e.g. `https://aurastore-backend-fawn.vercel.app/api`).
* **Backend (Vercel Serverless):** Deploy the `/backend` directory (`backend/vercel.json` + `backend/api/index.ts`). Set environment variables `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, and `CLIENT_URL` (your Vercel frontend URL).
* **Database (Neon PostgreSQL):** Provision a managed PostgreSQL instance on Neon and supply the pooled connection string as `DATABASE_URL`.

---

## 💼 CV Highlights

* **Built a full-stack store** with product catalog, database-persisted shopping cart, checkout flow, and customer order history using 18+ RESTful APIs.
* **Implemented hardened JWT authentication** with single-session enforcement, strong password validation, customer-only registration/password-reset, and a role-isolated administrator dashboard.
* **Deployed on Vercel & Neon PostgreSQL** with Docker Compose support, automated database seeding, and 21 Jest/Supertest integration tests.
