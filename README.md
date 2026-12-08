# Zenith Store — Full-Stack Next.js E-Commerce Web App

A production-grade, full-stack E-commerce Web App built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB Atlas, Auth.js, and Zustand.

---

## 🌟 Features Overview

### 1. Storefront (User Side)
- **Catalog & Search:** Browse 6,800+ products with server-side pagination, category/brand filters, and client-side sorting.
- **Incremental Static Regeneration (ISR):** Products listing and product details cached with 60s periodic revalidation.
- **Advanced Routing Quick View:** Intercepting routes & parallel modal slot (`@modal/(.)products/[id]`) for previewing items without losing browse context.
- **Cart & Wishlist State:** Managed via **Zustand** with `localStorage` persistence.
- **Cart Synchronization:** Seamlessly merges guest cart from `localStorage` into MongoDB upon login.
- **Verified COD Checkout:** Real-time stock validation, server-side price recalculation, order creation with `PENDING` status.
- **My Orders & Tracking:** Timeline audit history, cancellation (if `PENDING`/`CONFIRMED`), and 7-day return requests.
- **Verified Reviews:** Only customers with delivered orders can review products; automatically recalculates product average rating and count.

### 2. Admin Panel (`/admin`)
- **Ledger-Based Revenue Metrics:** Accurate financial reporting derived from `RevenueEntry` ledger (`SALE` upon delivery, `REFUND` upon return).
  - Today's Revenue (00:00 AM to now)
  - Yesterday's Revenue
  - This Week's Revenue (Monday to now)
  - Last Week's Revenue (Previous Mon–Sun)
- **Controlled Order State Machine:** Strict validation against invalid status transitions (`PENDING` → `CONFIRMED` → `SHIPPED` → `DELIVERED` → `RETURN_REQUESTED` → `RETURNED`).
- **Inventory & Low Stock Alerts:** Flags products with stock ≤ 5.
- **Product Management (CRUD):** Add products with React Hook Form + Zod, edit attributes, and soft-delete products to preserve order histories.

---

## 🛠️ Technology Stack

| Domain | Technology |
|---|---|
| **Framework** | Next.js (App Router), TypeScript, Tailwind CSS |
| **Database** | MongoDB Atlas via Mongoose |
| **Authentication** | Auth.js (NextAuth) — Credentials + Google Provider |
| **Client State** | Zustand (`persist` middleware with `localStorage`) |
| **Forms & Validation** | React Hook Form, Zod, Server Actions |
| **Icons** | Lucide React |

---

## 🔐 Test Login Credentials

| Role | Email | Password |
|---|---|---|
| **ADMIN** | `admin@zenithstore.com` | `Admin@123456` |
| **USER** | `customer@zenithstore.com` | `User@123456` |

---

## 🔄 Order Status Transition State Machine

| From Status | Allowed To Status | Authorized Roles | Condition / Action |
|---|---|---|---|
| `PENDING` | `CONFIRMED` | ADMIN | Confirmed for packing |
| `PENDING` | `REJECTED` | ADMIN | Requires reason, restores stock |
| `PENDING` | `CANCELLED` | USER / ADMIN | Requires reason, restores stock |
| `CONFIRMED` | `SHIPPED` | ADMIN | Dispatched with tracking |
| `CONFIRMED` | `REJECTED` | ADMIN | Requires reason, restores stock |
| `CONFIRMED` | `CANCELLED` | USER / ADMIN | Requires reason, restores stock |
| `SHIPPED` | `DELIVERED` | ADMIN | **Creates SALE ledger entry** |
| `DELIVERED` | `RETURN_REQUESTED` | USER | Allowed only within 7 days of delivery |
| `RETURN_REQUESTED` | `RETURNED` | ADMIN | **Creates REFUND ledger entry**, restores stock |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | ADMIN | Admin denies return request |

---

## 📊 State Management Explanation (Topic 14)

1. **Why Zustand for Cart & Wishlist?**
   Zustand provides lightweight, boilerplate-free state management outside the React tree with native middleware support (`persist`), allowing cart and wishlist items to survive page reloads and browser restarts for guest users.
2. **Why Local UI State Stays Local?**
   Ephemeral state such as modals, menu open/close toggles, and search inputs are component-specific and don't need to be shared globally.
3. **Why No Provider Wrapper is Needed?**
   Zustand stores are created via `create()` as standalone external stores subscribing components via hooks without unnecessary context re-renders.
4. **Why Database is Source of Truth for Logged-In Users?**
   Client state can be manipulated; therefore, checkout and stock validation always pull verified product prices and inventories directly from MongoDB.

---

## 🚀 Setup & Seed Instructions

1. Configure `.env.local`:
```env
STORE_NAME="Zenith Store"
NEXT_PUBLIC_STORE_NAME="Zenith Store"
MONGODB_URI="your-mongodb-atlas-uri"
AUTH_SECRET="your-generated-auth-secret"
NEXTAUTH_URL="http://localhost:3000"
```

2. Seed Database:
```bash
npx tsx scripts/seed.ts
```

3. Run Development Server:
```bash
npm run dev
```
