"use client";

import { useTransition } from "react";
import { deleteProductAction } from "@/actions/product.actions";
import { Trash2 } from "lucide-react";

export function DeleteProductButton({ productId }: { productId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm("Are you sure you want to deactivate/delete this product?")) {
      startTransition(async () => {
        await deleteProductAction(productId);
        window.location.reload();
      });
    }
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer disabled:opacity-40"
      title="Delete Product"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
