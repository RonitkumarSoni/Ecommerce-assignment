"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createProductAction } from "@/actions/product.actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().min(1, "Price must be greater than 0"),
  stock: z.number().min(0, "Stock cannot be negative"),
  category: z.string().min(2, "Category is required"),
  brand: z.string().min(2, "Brand is required"),
  image: z.string().url("Must be a valid image URL").or(z.literal("")),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function NewProductPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as any,
  });

  const onSubmit = async (data: ProductFormData) => {
    setLoading(true);
    setServerError("");

    const formData = new FormData();
    Object.entries(data).forEach(([key, val]) => {
      formData.append(key, String(val));
    });

    const res = await createProductAction(formData);
    if (res.success) {
      router.push("/admin/products");
    } else {
      setServerError(res.message || "Failed to create product");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Add New Product</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create a new item in the catalog with React Hook Form + Zod validation
          </p>
        </div>

        {serverError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="name">
              Product Name *
            </label>
            <input
              id="name"
              {...register("name")}
              placeholder="e.g. Wireless Pro Earbuds"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
            {errors.name && <p className="mt-1 text-[11px] text-rose-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="description">
              Description *
            </label>
            <textarea
              id="description"
              {...register("description")}
              rows={3}
              placeholder="Detailed specifications and product description..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
            {errors.description && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="price">
                Price (₹) *
              </label>
              <input
                id="price"
                type="number"
                {...register("price", { valueAsNumber: true })}
                placeholder="1499"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
              {errors.price && <p className="mt-1 text-[11px] text-rose-600">{errors.price.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="stock">
                Available Stock *
              </label>
              <input
                id="stock"
                type="number"
                {...register("stock", { valueAsNumber: true })}
                placeholder="25"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
              {errors.stock && <p className="mt-1 text-[11px] text-rose-600">{errors.stock.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="category">
                Category *
              </label>
              <input
                id="category"
                {...register("category")}
                placeholder="Electronics"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
              {errors.category && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="brand">
                Brand *
              </label>
              <input
                id="brand"
                {...register("brand")}
                placeholder="Zenith"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
              {errors.brand && <p className="mt-1 text-[11px] text-rose-600">{errors.brand.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="image">
              Image URL
            </label>
            <input
              id="image"
              {...register("image")}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
            {errors.image && <p className="mt-1 text-[11px] text-rose-600">{errors.image.message}</p>}
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Link
              href="/admin/products"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Create Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
