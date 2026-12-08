import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Package, ArrowRight } from "lucide-react";

export default async function UserOrdersPage() {
  const user = await requireUser();
  await connectToDatabase();

  const orders = await Order.find({ user: user.id }).sort({ createdAt: -1 }).lean();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Orders</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Track, review, or return your previous orders</p>
        </div>
        <Link
          href="/products"
          className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800"
        >
          Shop More
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/80 p-12 rounded-2xl border border-blue-100 dark:border-slate-800 text-center shadow-sm">
          <Package className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold">No Orders Yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">Looks like you have not placed any orders yet.</p>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-full bg-[#0a1628] dark:bg-blue-600 text-white font-semibold text-xs hover:bg-blue-900 dark:hover:bg-blue-500 transition-colors inline-block"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o: any) => {
            const orderId = o._id.toString();
            return (
              <div
                key={orderId}
                className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm font-mono">{o.orderNumber}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {o.items.length} item(s) • Total: <strong>₹{o.total.toLocaleString("en-IN")}</strong> (COD)
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      o.status === "DELIVERED"
                        ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300"
                        : o.status === "CANCELLED" || o.status === "REJECTED"
                        ? "bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300"
                        : o.status === "SHIPPED"
                        ? "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300"
                        : "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300"
                    }`}
                  >
                    {o.status}
                  </span>
                  <Link
                    href={`/orders/${orderId}`}
                    className="p-2 rounded-xl border border-blue-100 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
