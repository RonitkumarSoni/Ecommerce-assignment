"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { ShoppingBag, Check } from "lucide-react";

export function ProductInteractiveControls({
  productId,
  name,
  price,
  image,
  stock,
  variants = [],
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  variants?: Array<{ name: string; options: string[] }>;
}) {
  const [selectedVariant, setSelectedVariant] = useState(
    variants[0]?.options[0] || "Standard"
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem({
      productId,
      name,
      price,
      image,
      variant: selectedVariant,
      quantity,
      stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const isOutOfStock = stock <= 0;

  return (
    <div className="space-y-6 pt-4 border-t border-blue-100 dark:border-slate-800">
      {/* Variant Selector */}
      {variants.length > 0 && variants[0].options.length > 0 && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-2">
            Select {variants[0].name || "Variant"}
          </label>
          <div className="flex flex-wrap gap-2">
            {variants[0].options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedVariant(opt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  selectedVariant === opt
                    ? "border-blue-700 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300"
                    : "border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 dark:hover:border-slate-600"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider mb-2">
          Quantity
        </label>
        <div className="inline-flex items-center border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 overflow-hidden">
          <button
            type="button"
            disabled={quantity <= 1 || isOutOfStock}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer font-bold"
          >
            -
          </button>
          <span className="px-4 py-1.5 text-xs font-semibold">{quantity}</span>
          <button
            type="button"
            disabled={quantity >= stock || isOutOfStock}
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            className="px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer font-bold"
          >
            +
          </button>
        </div>
        <span className="ml-3 text-xs text-slate-500 dark:text-slate-400">
          {stock > 0 ? `${stock} available in stock` : "Out of stock"}
        </span>
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        disabled={isOutOfStock}
        onClick={handleAddToCart}
        className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full font-semibold text-sm shadow-md transition-all cursor-pointer ${
          added
            ? "bg-emerald-600 text-white"
            : isOutOfStock
            ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none"
            : "bg-[#0a1628] dark:bg-blue-600 hover:bg-blue-900 dark:hover:bg-blue-500 text-white shadow-blue-200 dark:shadow-none"
        }`}
      >
        {added ? (
          <>
            <Check className="w-4 h-4" /> Added to Cart!
          </>
        ) : isOutOfStock ? (
          "Out of Stock"
        ) : (
          <>
            <ShoppingBag className="w-4 h-4" /> Add to Cart (₹{(price * quantity).toLocaleString("en-IN")})
          </>
        )}
      </button>
    </div>
  );
}
