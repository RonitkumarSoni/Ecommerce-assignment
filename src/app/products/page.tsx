import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { SearchFilterBar } from "@/components/SearchFilterBar";
import { SafeProductImage } from "@/components/SafeProductImage";
import { Star, ShoppingBag } from "lucide-react";
import { WishlistButton } from "@/components/WishlistButton";

// ISR: revalidate every 60 seconds
export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams.page) || 1;
  const limit = 15;
  const category = (resolvedParams.category as string) || "";
  const brand = (resolvedParams.brand as string) || "";
  const search = (resolvedParams.search as string) || "";
  const sort = (resolvedParams.sort as string) || "newest";

  await connectToDatabase();

  const query: any = { isActive: true };
  if (category) query.category = category;
  if (brand) query.brand = brand;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  let sortOption: any = { createdAt: -1 };
  if (sort === "price-low") sortOption = { price: 1 };
  if (sort === "price-high") sortOption = { price: -1 };
  if (sort === "rating") sortOption = { rating: -1 };

  const totalProducts = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sortOption)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const totalPages = Math.ceil(totalProducts / limit) || 1;

  return (
    <div className="space-y-4">
      {/* Top Controls Bar (Dashboard Header) */}
      <div className="sticky top-0 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-white/80 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            {category || brand || (search ? `Results for "${search}"` : "Explore Catalog")}
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Showing <strong className="text-slate-800 dark:text-slate-200">{products.length}</strong> of {totalProducts.toLocaleString()} items
          </p>
        </div>
        <SearchFilterBar initialSearch={search} initialSort={sort} />
      </div>

      {/* Product Grid inside scroll container */}
      {products.length === 0 ? (
        <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">No products found</p>
          <p className="text-xs mt-1">Try clearing filters or search with another term.</p>
          <Link href="/products" className="inline-block mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Reset All Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((p: any) => {
            const prodId = p._id.toString();
            return (
              <div
                key={prodId}
                className="group relative bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-4 shadow-sm hover:shadow-md hover:border-blue-200 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative w-full h-44 rounded-xl overflow-hidden mb-3 bg-slate-50 dark:bg-slate-800">
                    <SafeProductImage
                      src={p.image}
                      alt={p.name}
                      category={p.category}
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <WishlistButton productId={prodId} />
                    </div>
                  </div>

                  <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mb-1 uppercase tracking-wider">
                    {p.category}
                  </div>
                  <Link href={`/products/${prodId}`}>
                    <h2 className="font-bold text-xs text-slate-900 dark:text-white leading-snug hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2">
                      {p.name}
                    </h2>
                  </Link>
                  {p.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{p.description}</p>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-black text-slate-900 dark:text-white">₹{p.price.toLocaleString("en-IN")}</span>
                    <div className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold mt-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />
                      <span>{p.rating ? p.rating.toFixed(1) : "New"}</span>
                      {p.numReviews > 0 && <span className="text-slate-400 font-normal">({p.numReviews})</span>}
                    </div>
                  </div>

                  <Link
                    href={`/products/${prodId}`}
                    className="w-7 h-7 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white flex items-center justify-center transition-colors shadow-sm"
                    title="View details"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4 pb-2">
          {page > 1 && (
            <Link
              href={`/products?page=${page - 1}${category ? `&category=${category}` : ""}${brand ? `&brand=${brand}` : ""}${search ? `&search=${search}` : ""}&sort=${sort}`}
              className="px-3 py-1.5 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-blue-50 dark:hover:bg-slate-700"
            >
              Previous
            </Link>
          )}
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-3">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/products?page=${page + 1}${category ? `&category=${category}` : ""}${brand ? `&brand=${brand}` : ""}${search ? `&search=${search}` : ""}&sort=${sort}`}
              className="px-3 py-1.5 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-blue-50 dark:hover:bg-slate-700"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
