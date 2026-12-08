"use client";

import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/stores/cart.store";
import { useSession } from "next-auth/react";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";

export default function CartPage() {
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);

  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 dark:text-slate-400">Loading your cart...</div>;
  }

  const subtotal = getSubtotal();
  const shippingFee = subtotal > 1000 || subtotal === 0 ? 0 : 50;
  const total = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white dark:bg-slate-900/80 p-8 rounded-2xl border border-blue-100 dark:border-slate-800 text-center shadow-sm">
        <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold mb-2">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Explore our curated catalog and add your favorite items!</p>
        <Link
          href="/products"
          className="px-6 py-2.5 rounded-full bg-[#0a1628] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-blue-900 dark:hover:bg-blue-500 transition-colors inline-block"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Shopping Cart ({items.length} items)</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 font-semibold cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}_${item.variant || ""}`}
              className="flex items-center gap-4 bg-white dark:bg-slate-900/80 p-4 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm"
            >
              <div className="relative w-20 h-20 rounded-xl bg-blue-50/50 dark:bg-slate-800 overflow-hidden shrink-0">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No img</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-semibold text-sm hover:text-blue-700 dark:hover:text-blue-400 truncate block"
                >
                  {item.name}
                </Link>
                {item.variant && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Option: {item.variant}</div>
                )}
                <div className="text-sm font-bold mt-1">
                  ₹{item.price.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="flex items-center border border-blue-100 dark:border-slate-700 rounded-lg bg-blue-50/50 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => decreaseQuantity(item.productId, item.variant)}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-[#0a1628] dark:hover:text-white cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => increaseQuantity(item.productId, item.variant)}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-[#0a1628] dark:hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-right min-w-[70px]">
                <div className="text-sm font-extrabold">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.productId, item.variant)}
                className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm h-fit space-y-4">
          <h2 className="text-base font-bold border-b border-blue-50 dark:border-slate-800 pb-3">Order Summary</h2>
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee (COD)</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
              </span>
            </div>
            {subtotal <= 1000 && subtotal > 0 && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400">Add ₹{(1000 - subtotal).toLocaleString("en-IN")} more for FREE Delivery!</p>
            )}
            <div className="border-t border-blue-50 dark:border-slate-800 pt-3 flex justify-between text-sm font-extrabold">
              <span>Estimated Total</span>
              <span className="text-blue-700 dark:text-blue-400">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href={session?.user ? "/checkout" : "/login?callbackUrl=/checkout"}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0a1628] dark:bg-blue-600 hover:bg-blue-900 dark:hover:bg-blue-500 text-white font-semibold text-xs shadow-md transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
