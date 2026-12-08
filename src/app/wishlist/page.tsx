"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const productIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);

  useEffect(() => {
    setMounted(true);
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    fetch(`/api/products?ids=${productIds.join(",")}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products) {
          setProducts(data.products);
        }
      })
      .finally(() => setLoading(false));
  }, [productIds]);

  if (!mounted || loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 dark:text-slate-400">Loading wishlist...</div>;
  }

  if (productIds.length === 0 || products.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white dark:bg-slate-900/80 p-8 rounded-2xl border border-blue-100 dark:border-slate-800 text-center shadow-sm">
        <div className="w-14 h-14 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold mb-2">Wishlist is Empty</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Save products you love so you can easily find them later!</p>
        <Link
          href="/products"
          className="px-6 py-2.5 rounded-full bg-[#0a1628] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-blue-900 dark:hover:bg-blue-500 transition-colors inline-block"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-8">My Wishlist ({products.length} saved)</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((p) => {
          const prodId = p._id.toString();
          return (
            <div
              key={prodId}
              className="bg-white dark:bg-slate-900/80 rounded-2xl border border-blue-100 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="relative w-full h-44 rounded-xl bg-blue-50/50 dark:bg-slate-800 overflow-hidden mb-3">
                  {p.image ? (
                    <Image src={p.image} alt={p.name} fill sizes="250px" className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(prodId)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-sm text-rose-600 dark:text-rose-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">
                  {p.category}
                </div>
                <Link href={`/products/${prodId}`}>
                  <h3 className="font-semibold text-xs leading-snug hover:text-blue-700 dark:hover:text-blue-400 line-clamp-2">
                    {p.name}
                  </h3>
                </Link>
              </div>

              <div className="mt-4 pt-3 border-t border-blue-50 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold">₹{p.price.toLocaleString("en-IN")}</span>
                <Link
                  href={`/products/${prodId}`}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
                >
                  View
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
