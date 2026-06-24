# PICCOLLO Backpack Store - Backend API

This is the Node.js & Express REST API server for the **PICCOLLO Backpack Store** e-commerce application. It uses **Prisma ORM** for connecting to a PostgreSQL database (hosted on Supabase) and provides secure session JWT authentication, cart calculations, address registries, review engines, and transactional checkout funnels.

---

## 🛠️ Tech Stack
* **Runtime**: Node.js (v18+)
* **Framework**: Express.js (TypeScript)
* **ORM**: Prisma Client (v5)
* **Database**: PostgreSQL (Supabase)
* **Authentication**: JWT token authorization validated in secure browser HTTP headers/cookies
* **Compilation**: `typescript` compiled to ES2022 modules

---

## 📁 Project Structure

```bash
backpack-store-backend/
├── prisma/
│   ├── schema.prisma        # Database schema definitions
│   └── seed.ts              # Seeding script for products, users, and reviews
├── src/
│   ├── controllers/         # Core API logic controllers
│   │   ├── address.controller.ts # User address CRUD operations
│   │   ├── admin.controller.ts   # Superuser actions, orders status updates
│   │   ├── auth.controller.ts    # Login, register, Google OAuth, and OTP validation
│   │   ├── cart.controller.ts    # Shopping cart items insertion/updating
│   │   ├── order.controller.ts   # Secure checkout, orders list, and tracking
│   │   ├── product.controller.ts # Catalog retrieval and descriptions
│   │   └── review.controller.ts  # Star ratings upserting and calculations
│   ├── middleware/          # Security middlewares
│   │   └── auth.ts              # authGuard & adminGuard JWT decoders
│   ├── routes/              # Express API router definitions
│   │   └── index.ts             # Routes endpoint directory
│   ├── services/            # Shared clients
│   │   └── db.ts                # Centralized PrismaClient instance
│   ├── app.ts               # Express configuration, CORS settings, JSON parsers
│   └── index.ts             # HTTP Server listener
├── tsconfig.json
├── package.json
└── .env                     # Environment configurations (ignored in Git)
```

---

## 🚀 Getting Started

### 1. Installation
Install dependencies:
```bash
npm install
```

### 2. Environment Configurations
Create a `.env` file in the root of `./backpack-store-backend`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/backpack_store?schema=public"
JWT_SECRET="your_custom_jwt_secret_key"
PORT=5000
```

### 3. Database Migrations & Seeding
Push the database schema directly to PostgreSQL:
```bash
npx prisma db push
```

Populate the database with pre-configured products, categories, reviews, and admin accounts:
```bash
npm run prisma:seed
```

### 4. Running the Server
Run the local hot-reloading development server:
```bash
npm run dev
```
The server will boot and listen at `http://localhost:5000/api`.

---

## 📚 Complete REST API Directory

All secure endpoints require the HTTP Header `Authorization: Bearer <your_jwt_token>`.

### 🔐 Authentication
* `POST /api/auth/register` — Create a new account.
* `POST /api/auth/login` — Sign in and receive user metadata & JWT token.
* `POST /api/auth/google-login` — Sign in or register instantly via Google OAuth.
* `POST /api/auth/request-otp` — Request 6-digit OTP code to verified email.
* `POST /api/auth/verify-otp` — Verify registration OTP code.
* `POST /api/auth/forgot-password` — Request password reset OTP.
* `POST /api/auth/reset-password` — Set new password using verified OTP.
* `GET /api/auth/me` *(Secure)* — Fetch active user profile details.
* `PUT /api/auth/profile` *(Secure)* — Update full name, phone number, and date of birth.
* `PUT /api/auth/notifications` *(Secure)* — Save newsletter & update notification preferences.
* `PUT /api/auth/change-password` *(Secure)* — Verify old password and set new one.

### 📍 Addresses *(All Secure)*
* `GET /api/addresses` — List all saved addresses for the authenticated user.
* `POST /api/addresses` — Add a new shipping address (defaults to India).
* `PUT /api/addresses/:id` — Update an existing address.
* `DELETE /api/addresses/:id` — Delete a saved address.

### 🎒 Products
* `GET /api/products` — Retrieve all backpacks (supports search, categories, and colors sorting).
* `GET /api/products/:id` — Get comprehensive details, features, specs, and gallery images.
* `GET /api/products/:id/reviews` — Fetch public review lists.
* `POST /api/products/:id/reviews` *(Secure)* — Submit or update a 1-5 star rating and comment.

### 🛒 Shopping Cart *(All Secure)*
* `GET /api/cart` — Retrieve active cart items.
* `POST /api/cart/add` — Insert a backpack swatch to the cart.
* `PUT /api/cart/update` — Adjust item quantity.
* `DELETE /api/cart/remove/:productId` — Remove an item from the cart.
* `DELETE /api/cart/clear` — Reset active shopping cart.

### 📦 Orders *(All Secure)*
* `POST /api/orders/checkout` — Place an order. Recalculates totals from the database and clears active cart items transactionally.
* `GET /api/orders` — List past order receipts.
* `GET /api/orders/:id` — Fetch live delivery tracking, Estimated Delivery dates, and carrier timeline details.

### 👑 Admin API *(Secure & Admin Only)*
* `GET /api/admin/users` — List all registered user details.
* `PUT /api/admin/users/:id/role` — Update a user's role (`user` or `admin`).
* `GET /api/admin/orders` — List all orders across all store users.
* `PUT /api/admin/orders/:id/status` — Modify order status (`processing`, `shipped`, `delivered`, `cancelled`).
* `POST /api/admin/products` — Create a new backpack card.
* `PUT /api/admin/products/:id` — Modify an existing product in the catalog.
* `DELETE /api/admin/products/:id` — Remove a product from the database catalog.
