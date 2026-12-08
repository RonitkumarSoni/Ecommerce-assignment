import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import Link from "next/link";
import { OrderStatus } from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const statusFilter = (resolved.status as string) || "PENDING";
  const search = (resolved.search as string) || "";

  await connectToDatabase();

  const query: any = {};
  if (statusFilter && statusFilter !== "ALL") {
    query.status = statusFilter;
  }
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: "i" } },
      { "shippingAddress.fullName": { $regex: search, $options: "i" } },
      { "shippingAddress.phone": { $regex: search, $options: "i" } },
    ];
  }

  const orders = await Order.find(query).sort({ createdAt: -1 }).limit(50).lean();

  const tabs: Array<{ label: string; value: string }> = [
    { label: "Pending", value: "PENDING" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Shipped", value: "SHIPPED" },
    { label: "Delivered", value: "DELIVERED" },
    { label: "Return Req.", value: "RETURN_REQUESTED" },
    { label: "Returned", value: "RETURNED" },
    { label: "Cancelled/Rejected", value: "CANCELLED" },
    { label: "All Orders", value: "ALL" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
          <p className="text-xs text-slate-500 mt-1">Controlled state machine updates for customer orders</p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={`/admin/orders?status=${tab.value}`}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              statusFilter === tab.value
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No orders match the current status filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order Ref</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o: any) => (
                  <tr key={o._id.toString()} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold font-mono text-slate-900">{o.orderNumber}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{o.shippingAddress.fullName}</td>
                    <td className="py-3 px-4 text-slate-500">{o.shippingAddress.city}, {o.shippingAddress.state}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">₹{o.total.toLocaleString("en-IN")}</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          o.status === "DELIVERED"
                            ? "bg-emerald-100 text-emerald-800"
                            : o.status === "CANCELLED" || o.status === "REJECTED"
                            ? "bg-rose-100 text-rose-800"
                            : o.status === "SHIPPED"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/orders/${o._id.toString()}`}
                        className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100"
                      >
                        Process
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
