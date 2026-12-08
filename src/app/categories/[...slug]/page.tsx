import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star } from "lucide-react";
import { WishlistButton } from "@/components/WishlistButton";

export const revalidate = 60;

export default async function CategorySubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  await connectToDatabase();

  const categoryName = decodeURIComponent(slug[0] || "");
  const subCategoryName = slug[1] ? decodeURIComponent(slug[1]) : "";

  const query: any = {
    isActive: true,
    category: new RegExp(`^${categoryName}$`, "i"),
  };

  if (subCategoryName) {
    query.subCategory = new RegExp(`^${subCategoryName}$`, "i");
  }

  const products = await Product.find(query).limit(50).lean();

  const title = subCategoryName
    ? `${subCategoryName} (${categoryName})`
    : categoryName;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> All Categories
      </Link>

      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 capitalize tracking-tight">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Showing {products.length} product{products.length === 1 ? "" : "s"}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">No products found in this category.</p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 bg-indigo-600 text-white text-xs font-medium rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Browse all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product: any) => (
            <div
              key={product._id.toString()}
              className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col justify-between hover:shadow-md transition-shadow group relative"
            >
              <div className="absolute top-5 right-5 z-10">
                <WishlistButton productId={product._id.toString()} />
              </div>

              <Link href={`/products/${product._id}`} className="space-y-3 block">
                <div className="aspect-square bg-slate-50 rounded-xl overflow-hidden relative">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      No Image
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-[10px] uppercase font-semibold text-indigo-600 tracking-wider">
                    {product.brand || product.category}
                  </p>
                  <h3 className="text-xs sm:text-sm font-semibold text-slate-900 line-clamp-2 mt-0.5">
                    {product.name}
                  </h3>
                </div>
              </Link>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-3">
                <span className="text-sm sm:text-base font-bold text-slate-900">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="inline-flex items-center text-[11px] font-semibold text-amber-600">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                  {product.rating ? product.rating.toFixed(1) : "New"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
