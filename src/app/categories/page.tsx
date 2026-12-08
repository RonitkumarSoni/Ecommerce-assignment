import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { FolderTree, ArrowRight } from "lucide-react";

export const revalidate = 300;

export default async function CategoriesPage() {
  await connectToDatabase();
  const categories = await Product.distinct("category", { isActive: true });

  const categoryCards = await Promise.all(
    categories.map(async (cat) => {
      const count = await Product.countDocuments({ category: cat, isActive: true });
      const sample = await Product.findOne({ category: cat, isActive: true }).select("image").lean();
      return {
        name: cat,
        count,
        image: sample?.image || "",
      };
    })
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Explore Categories</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Browse our products organized by department</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categoryCards.map((cat) => (
          <Link
            key={cat.name}
            href={`/products?category=${encodeURIComponent(cat.name)}`}
            className="group bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 group-hover:bg-blue-700 dark:group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <FolderTree className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs text-slate-400 dark:text-slate-500">{cat.count} Items</span>
              </div>
            </div>

            <div className="pt-3 border-t border-blue-50 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
              <span>View Collection</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
