"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

export function WishlistButton({ productId }: { productId: string }) {
  const [mounted, setMounted] = useState(false);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(productId));

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      className="p-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200 shadow-sm hover:scale-110 transition-transform cursor-pointer"
      title={mounted && isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        className={`w-4 h-4 ${
          mounted && isInWishlist ? "fill-rose-500 stroke-rose-500" : "text-slate-500"
        }`}
      />
    </button>
  );
}
