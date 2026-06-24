# PICCOLLO Backpack Store - Backend AI Guidelines

This document provides specialized guidelines and conventions for AI coding agents modifying or extending the **PICCOLLO Backend API** codebase.

---

## 💾 Prisma Database Guidelines

Our database uses Prisma ORM mapping to PostgreSQL. When updating the `prisma/schema.prisma` file, strictly adhere to the following rules:

### 1. Maintain Relational Integrity
* Avoid changing column names in the core models (`User`, `Product`, `Order`, `Address`) without verifying all related foreign key definitions.
* Always define appropriate `onDelete: Cascade` handlers on user-bound relations (e.g. `Address`, `Cart`, `Order`, `Review`) so that deleting a user clears their dependent e-commerce states automatically and prevents database isolation blocks.

### 2. Synchronization Workflow
* **Do NOT use `npx prisma migrate dev`**: Since the database is directly synchronized using db push utilities, always apply changes using:
  ```bash
  npx prisma db push
  ```
* Immediately run `npx prisma generate` after a successful push to re-compile the local `@prisma/client` types and auto-completes.

---

## 🔒 Security & Middleware Protocols

Our API endpoints enforce JWT security using strict middleware structures:

### 1. Route Protection
* Any route managing user-specific data **must** integrate the `authGuard` middleware in `routes/index.ts`.
* Example:
  ```typescript
  router.get('/addresses', authGuard, getUserAddresses);
  ```
* Admin-only operations must integrate both `authGuard` and `adminGuard`:
  ```typescript
  router.get('/admin/orders', authGuard, adminGuard, getAdminAllOrders);
  ```

### 2. Authenticated Session Retrieval
* The `authGuard` middleware decodes the JWT bearer token and binds the decoded user metadata into Express `req.user`.
* Inside controllers, cast the request to `AuthenticatedRequest` (defined in `middleware/auth.ts`) to securely access the user's ID:
  ```typescript
  import { AuthenticatedRequest } from '../middleware/auth.js';
  
  export async function controllerAction(req: AuthenticatedRequest, res: Response) {
    const userId = req.user?.id; // Guaranteed to be present if authGuard is utilized
    if (!req.user) return res.status(401).json({ error: 'Unauthorized.' });
    ...
  }
  ```

---

## 📦 Transactional & Controller Architectures

### 1. Recalculate Averages on Mutate
* When writing reviews, never recalculate averages on the frontend. The `createOrUpdateReview` controller in `review.controller.ts` is responsible for running database calculations inside a transaction, writing the computed overall ratings and reviews count to the cached columns inside `Product`, and committing.

### 2. Multi-Operation Prisma Transactions
* To prevent orphaned order items or partial cart wipes on network drops, checkout actions must always be committed inside a database `$transaction` block:
  ```typescript
  const order = await prisma.$transaction(async (tx) => {
    // 1. Create main Order record
    // 2. Create OrderItems in bulk using createMany
    // 3. Wipes User's active CartItems
    return newOrder;
  });
  ```

### 3. Error Log Management
* Always wrap database access code blocks inside `try {} catch (error) {}` blocks.
* Print errors clearly using `console.error` with localized labels (e.g. `console.error('Checkout error:', error)`) and return standard JSON error structures to the frontend client:
  ```typescript
  return res.status(500).json({ error: 'An error occurred during checkout.' });
  ```
