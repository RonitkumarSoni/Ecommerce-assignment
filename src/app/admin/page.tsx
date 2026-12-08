import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { getDateRanges } from "@/lib/date-ranges";
import Link from "next/link";
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  ArrowRight,
  Clock,
  RotateCcw,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await connectToDatabase();
  const ranges = getDateRanges();

  // 1. Order Status Counts (MongoDB countDocuments)
  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrders,
    returnWaitingOrders,
    totalProducts,
    totalUsers,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    Product.countDocuments({ isActive: true }),
    User.countDocuments(),
  ]);

  // 2. Revenue Aggregation from RevenueEntry ledger (Part G2)
  async function getRevenueBetween(start: Date, end: Date) {
    const result = await RevenueEntry.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    return result[0]?.total || 0;
  }

  const [todayRevenue, yesterdayRevenue, thisWeekRevenue, lastWeekRevenue] = await Promise.all([
    getRevenueBetween(ranges.today.start, ranges.today.end),
    getRevenueBetween(ranges.yesterday.start, ranges.yesterday.end),
    getRevenueBetween(ranges.thisWeek.start, ranges.thisWeek.end),
    getRevenueBetween(ranges.lastWeek.start, ranges.lastWeek.end),
  ]);

  // 3. Low stock products (stock <= 5)
  const lowStockProducts = await Product.find({ isActive: true, stock: { $lte: 5 } })
    .limit(5)
    .lean();

  // 4. Recent Orders
  const recentOrders = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard & Metrics</h1>
        <p className="text-xs text-slate-500 mt-1">Live order management, ledger statistics, and inventory state</p>
      </div>

      {/* Revenue Ledger Statistics (Part G2) */}
      <div>
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
          Revenue Performance (Delivered Ledger)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-medium">Today's Revenue</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              ₹{todayRevenue.toLocaleString("en-IN")}
            </div>
            <span className="text-[10px] text-emerald-600 font-bold">Since 00:00 AM</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-medium">Yesterday's Revenue</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              ₹{yesterdayRevenue.toLocaleString("en-IN")}
            </div>
            <span className="text-[10px] text-slate-400">Full 24-hr cycle</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-medium">This Week's Revenue</span>
            <div className="text-2xl font-black text-indigo-600 mt-1">
              ₹{thisWeekRevenue.toLocaleString("en-IN")}
            </div>
            <span className="text-[10px] text-indigo-500 font-bold">From Monday 00:00</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-medium">Last Week's Revenue</span>
            <div className="text-2xl font-black text-slate-700 mt-1">
              ₹{lastWeekRevenue.toLocaleString("en-IN")}
            </div>
            <span className="text-[10px] text-slate-400">Previous Mon-Sun</span>
          </div>
        </div>
      </div>

      {/* Order Status Counters */}
      <div>
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
          Order Status Pipeline
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
            <span className="text-xs text-slate-500">Total</span>
            <div className="text-xl font-bold text-slate-900 mt-1">{totalOrders}</div>
          </div>
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-center">
            <span className="text-xs text-amber-800 font-bold">Pending</span>
            <div className="text-xl font-bold text-amber-900 mt-1">{pendingOrders}</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-center">
            <span className="text-xs text-blue-800 font-bold">In-Transit</span>
            <div className="text-xl font-bold text-blue-900 mt-1">{inProgressOrders}</div>
          </div>
          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 text-center">
            <span className="text-xs text-emerald-800 font-bold">Delivered</span>
            <div className="text-xl font-bold text-emerald-900 mt-1">{deliveredOrders}</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 text-center">
            <span className="text-xs text-purple-800 font-bold">Returns Req.</span>
            <div className="text-xl font-bold text-purple-900 mt-1">{returnWaitingOrders}</div>
          </div>
          <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 text-center">
            <span className="text-xs text-rose-800 font-bold">Cancelled</span>
            <div className="text-xl font-bold text-rose-900 mt-1">{cancelledOrders}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Recent Customer Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-indigo-600 hover:underline">
              View All Orders
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Total</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((o: any) => (
                  <tr key={o._id.toString()}>
                    <td className="py-3 font-bold font-mono text-slate-800">{o.orderNumber}</td>
                    <td className="py-3 text-slate-600">{o.shippingAddress?.fullName || o.user?.name || "Customer"}</td>
                    <td className="py-3 font-semibold text-slate-900">₹{o.total.toLocaleString("en-IN")}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/admin/orders/${o._id.toString()}`}
                        className="text-indigo-600 font-bold hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-sm font-bold text-slate-900">Low Stock Alert (≤ 5)</h2>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-slate-500">All inventory items are well-stocked!</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p: any) => (
                <div
                  key={p._id.toString()}
                  className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-200/60 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-slate-800 truncate">{p.name}</p>
                    <p className="text-slate-500">{p.category}</p>
                  </div>
                  <span className="font-extrabold text-amber-700 bg-white px-2 py-1 rounded-md border border-amber-200">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}

          <Link
            href="/admin/products/new"
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors"
          >
            + Add New Product
          </Link>
        </div>
      </div>
    </div>
  );
}
