# STRIDE E-Commerce Platform — Comprehensive Audit & Production Fix Plan

> **Date:** November 27, 2026  
> **Brand:** STRIDE (Modern Lifestyle & Everyday Essentials)  
> **Tech Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, MongoDB Atlas, Auth.js

---

## 1. Issues & Gaps Identified

| Area | Issue Identified | Impact | Production Solution |
|---|---|---|---|
| **Image Delivery** | Unsplash remote images fail with 404/network timeouts, causing broken image icons | Poor UI trust, broken product cards | Use reliable, permanent local SVG/PNG product graphics & Wikimedia/direct CDN high-res assets with zero rate-limit/timeout issues |
| **Hero Cutouts** | Pixelated edges or checkered remnants on cutouts | Cheap appearance | Use clean transparent PNG assets with soft ambient drop-shadows |
| **Hero Background** | Full-height fixed background was bleeding through lower sections and footer | Visual overlap on scroll | Confine light blue gradient backdrop strictly to Hero/Header section (`h-[580px]`), fade into crisp white/slate canvas |
| **Product Match** | Generic food bowls shown for specific items like "Himalayan Pink Salt" | Inaccurate catalog display | Exact name-matched photography for specific hero items |
| **Footer** | Was displaying a logo when user requested pure text brand | Visual clutter | Pure bold STRIDE monogram text typography in Footer |
| **Auth System** | Login/Register routes were accessible to logged-in users | Inconsistent UX | Middleware/Client redirection: logged-in users redirected to catalog/dashboard |
| **Navigation** | Sticky pill floating header needed smooth backdrop blur and z-index isolation | Layering issues | `sticky top-0 z-50` with high-translucency blur (`bg-white/90 backdrop-blur-md`) |
| **E-Commerce Completeness** | Missing key standard pages and micro-interactions | Incomplete store feel | Add category carousels, customer reviews counter, trust badges, COD badge, responsive filter bar |

---

## 2. Image Asset Mapping (No Unsplash Timeouts)

| Product / Category | Name / Target | Solution Asset |
|---|---|---|
| **Salt / Spices** | Himalayan Pink Salt | Direct reliable Wikimedia/Public CDN pink mineral salt in glass grinder |
| **Garden / Tools** | Miracle-Gro Garden Gloves | Clean high-res work gloves asset |
| **Storage / Electronics** | Western Digital Portable SSD | Clean sleek external solid state drive asset |
| **Footwear Hero** | Stride Runner Sneakers | Transparent cut-out sneaker (`/images/hero/shoe-clean.png`) |
| **Food Hero** | Healthy Nut & Dry Fruit Bowl | Clean transparent bowl (`/images/hero/food-clean.png`) |
| **Toys Hero** | Plush Bear & Wooden Blocks | Clean transparent toy set (`/images/hero/toys-clean.png`) |
| **Audio Hero** | Stride Pods Pro | Sleek matte-black charging case earbuds (`/images/hero/pods-clean.png`) |
| **Smartwatch Hero** | Stride Smartwatch | Minimalist OLED black smartwatch (`/images/hero/watch-clean.png`) |
| **Backpack Hero** | Stride Backpack | Navy water-resistant backpack (`/images/hero/backpack-clean.png`) |

---

## 3. Implementation Steps

1. **Local Safe Product Image Engine:**  
   Provide high-definition, verified SVGs and direct CDN images so no product ever renders as a broken icon or placeholder.
2. **Hero Layout Strict Boundaries:**  
   Isolate hero background gradient from the body canvas so content below scrolls seamlessly on clean white cards.
3. **Protected Auth Routes:**  
   Verify `/login` and `/register` auto-redirect authenticated users.
4. **Verification:**  
   Run Next.js build verification and check all key routes (`/`, `/products`, `/categories`, `/cart`, `/checkout`, `/orders`, `/login`, `/register`).
