"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  // Remove footer on products dashboard page, and on login/register pages
  if (pathname?.startsWith("/products") || pathname === "/login" || pathname === "/register") {
    return null;
  }

  return (
    <footer className="relative z-10 w-full mt-auto border-t border-blue-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <span className="text-xl font-black tracking-tighter bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 bg-clip-text text-transparent drop-shadow-sm">
                STRIDE
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Everyday essentials & premium catalog built for modern living. Powered by Next.js App Router, TypeScript, and MongoDB.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/products" className="hover:text-blue-700 dark:hover:text-blue-400">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-blue-700 dark:hover:text-blue-400">Categories</Link></li>
              <li><Link href="/cart" className="hover:text-blue-700 dark:hover:text-blue-400">Shopping Cart</Link></li>
              <li><Link href="/wishlist" className="hover:text-blue-700 dark:hover:text-blue-400">Saved Items</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Customer Care</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/orders" className="hover:text-blue-700 dark:hover:text-blue-400">Track Order</Link></li>
              <li><Link href="/terms" className="hover:text-blue-700 dark:hover:text-blue-400">Terms & Conditions</Link></li>
              <li><Link href="/about" className="hover:text-blue-700 dark:hover:text-blue-400">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-blue-700 dark:hover:text-blue-400">Contact Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Payment & Delivery</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              We exclusively support <strong>Cash on Delivery (COD)</strong> across all eligible regions.
            </p>
            <span className="inline-block px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold rounded-lg border border-emerald-200 dark:border-emerald-800">
              ✓ Verified COD Secure Delivery
            </span>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-blue-50 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>&copy; 2026 STRIDE. Built with Next.js App Router.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-slate-700 dark:hover:text-slate-200">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-700 dark:hover:text-slate-200">Terms of Service</Link>
            <Link href="/contact" className="hover:text-slate-700 dark:hover:text-slate-200">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
