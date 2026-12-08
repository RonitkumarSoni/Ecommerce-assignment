import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import Link from "next/link";
import Image from "next/image";
import { Plus, Edit, Trash2 } from "lucide-react";
import { DeleteProductButton } from "@/components/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const page = Number(resolved.page) || 1;
  const limit = 20;

  await connectToDatabase();
  const total = await Product.countDocuments();
  const products = await Product.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products Catalog ({total})</h1>
          <p className="text-xs text-slate-500 mt-1">Create, update, or soft-delete products</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-4">Image</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4">Active</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p: any) => {
              const prodId = p._id.toString();
              return (
                <tr key={prodId} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-4">
                    <div className="relative w-10 h-10 rounded-lg bg-slate-100 overflow-hidden">
                      {p.image && <Image src={p.image} alt={p.name} fill sizes="40px" className="object-cover" />}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900 max-w-[200px] truncate">{p.name}</td>
                  <td className="py-2.5 px-4 text-slate-600">{p.category}</td>
                  <td className="py-2.5 px-4 font-bold text-slate-900">₹{p.price.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{p.stock}</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right space-x-2">
                    <Link
                      href={`/admin/products/${prodId}/edit`}
                      className="inline-block p-1.5 text-slate-500 hover:text-indigo-600"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <DeleteProductButton productId={prodId} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
