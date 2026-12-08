"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useEffect, useState } from "react";
import { ShoppingBag, Heart, Shield, Menu, X, LogOut, Package, ArrowRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = useCartStore((state) => state.getTotalItems());
  const wishlistCount = useWishlistStore((state) => state.productIds.length);
  const setItems = useCartStore((state) => state.setItems);

  useEffect(() => {
    setMounted(true);
    if (session?.user?.id) {
      const localItems = useCartStore.getState().items;
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: localItems }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            setItems(data.items);
          }
        })
        .catch(() => {});
    }
  }, [session, setItems]);

  // Hide Navbar completely on login and signup/register pages (after all hooks are called)
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full pt-3 pb-2 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full shadow-md border border-white/80 dark:border-slate-800/80 px-4 sm:px-6 h-14 flex items-center justify-between transition-colors">
          {/* Logo with pure STRIDE branding */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
              <Image
                src="/images/stride_icon.jpg"
                alt="STRIDE Logo"
                fill
                sizes="32px"
                priority
                className="object-contain"
              />
            </div>
            <span className="text-lg font-black tracking-tighter text-[#0a1628] dark:text-white leading-none">
              STRIDE
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors py-1 ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400 font-bold border-b-2 border-blue-600 dark:border-blue-400"
                      : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 text-slate-700 dark:text-slate-300">
            <ThemeToggle />

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Wishlist"
            >
              <Heart className="w-4 h-4 stroke-[2]" />
              {mounted && wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-3.5 h-3.5 text-[9px] font-bold text-white bg-rose-500 rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 stroke-[2]" />
              {mounted && cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-3.5 h-3.5 text-[9px] font-bold text-white bg-blue-600 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            <span className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

            {/* Auth */}
            {session?.user ? (
              <div className="flex items-center gap-2">
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-[11px] font-semibold border border-purple-200 dark:border-purple-800"
                  >
                    <Shield className="w-3 h-3" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/orders"
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold hover:text-blue-600"
                >
                  <Package className="w-3.5 h-3.5" />
                  Orders
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="p-1 hover:text-red-600 cursor-pointer text-xs"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <Link
                  href="/login"
                  className="inline-flex items-center px-3 py-1.5 rounded-full text-slate-700 dark:text-slate-200 hover:text-blue-600 font-semibold transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-white bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 font-semibold shadow-sm transition-all"
                >
                  Register <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 md:hidden text-slate-700 hover:text-black"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 rounded-2xl border border-white/60 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            {session?.user ? (
              <>
                <div className="text-xs text-slate-500">Signed in as {session.user.name}</div>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-1 text-purple-700 font-semibold text-xs"
                  >
                    <Shield className="w-3.5 h-3.5" /> Admin Panel
                  </Link>
                )}
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1 text-slate-700 text-xs"
                >
                  <Package className="w-3.5 h-3.5" /> My Orders
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-left py-1 text-red-600 flex items-center gap-2 text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-1.5 text-center rounded-full border border-blue-200 text-xs font-semibold text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-1.5 text-center rounded-full bg-[#0a1628] text-xs font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
