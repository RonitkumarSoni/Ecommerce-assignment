import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { ProductInteractiveControls } from "@/components/ProductInteractiveControls";
import { WishlistButton } from "@/components/WishlistButton";
import { Suspense } from "react";
import { Star, ArrowLeft, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import mongoose from "mongoose";

export const revalidate = 60;

export async function generateStaticParams() {
  await connectToDatabase();
  const products = await Product.find({ isActive: true }).limit(20).select("_id").lean();
  return products.map((p) => ({
    id: p._id.toString(),
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const product = await Product.findById(id).lean();

  if (!product || !product.isActive) {
    notFound();
  }

  const prodId = product._id.toString();

  return (
    <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-blue-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Product Images */}
        <div>
          <div className="relative w-full aspect-square rounded-2xl bg-blue-50/50 dark:bg-slate-800 overflow-hidden border border-blue-100 dark:border-slate-700">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                No Image Available
              </div>
            )}
            <div className="absolute top-4 right-4">
              <WishlistButton productId={prodId} />
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">
              {product.brand ? `${product.brand} • ` : ""}
              {product.category}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-3">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1 text-amber-500 text-sm font-semibold">
                <Star className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                <span>{product.rating ? product.rating.toFixed(1) : "New"}</span>
              </div>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{product.numReviews} customer reviews</span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <span className="text-3xl font-extrabold">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 font-medium">(Inclusive of all taxes)</span>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{product.description}</p>

            {/* Value Props */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-blue-50 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400 mb-6">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>COD Available</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>7-Day Return</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>100% Genuine</span>
              </div>
            </div>
          </div>

          <ProductInteractiveControls
            productId={prodId}
            name={product.name}
            price={product.price}
            image={product.image || ""}
            stock={product.stock}
            variants={product.variants || []}
          />
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 pt-10 border-t border-blue-100 dark:border-slate-800">
        <h2 className="text-xl font-bold mb-6">Customer Reviews</h2>
        <Suspense fallback={<ReviewsLoadingFallback />}>
          <ProductReviewsSection productId={prodId} />
        </Suspense>
      </div>
    </div>
  );
}

function ReviewsLoadingFallback() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-40 bg-blue-100 dark:bg-slate-800 rounded"></div>
      <div className="h-20 bg-blue-50 dark:bg-slate-800 rounded-xl"></div>
    </div>
  );
}

async function ProductReviewsSection({ productId }: { productId: string }) {
  await connectToDatabase();
  const reviews = await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  if (reviews.length === 0) {
    return (
      <div className="bg-blue-50/50 dark:bg-slate-800/50 rounded-xl p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
        No reviews yet for this product. Delivered buyers can leave verified reviews!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r: any) => (
        <div key={r._id.toString()} className="p-4 rounded-xl border border-blue-50 dark:border-slate-800 bg-blue-50/30 dark:bg-slate-800/30">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs">{r.user?.name || "Customer"}</span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                Verified Purchase
              </span>
            </div>
            <div className="flex items-center gap-1 text-amber-500 text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              <span>{r.rating}/5</span>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{r.comment}</p>
        </div>
      ))}
    </div>
  );
}
