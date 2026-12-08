import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { notFound } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";
import { AdminOrderTransitionButtons } from "@/components/AdminOrderTransitionButtons";
import { ArrowLeft, Clock, MapPin, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const order = await Order.findById(id).lean();

  if (!order) {
    notFound();
  }

  const orderId = order._id.toString();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Process Order</span>
            <h1 className="text-xl font-extrabold text-slate-900 font-mono">{order.orderNumber}</h1>
            <p className="text-xs text-slate-400">Created: {new Date(order.createdAt).toLocaleString()}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                order.status === "DELIVERED"
                  ? "bg-emerald-100 text-emerald-800"
                  : order.status === "CANCELLED" || order.status === "REJECTED"
                  ? "bg-rose-100 text-rose-800"
                  : order.status === "SHIPPED"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Current: {order.status}
            </span>
          </div>
        </div>

        {/* State Machine Transition Actions (Admin authority) */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            Available Status Transitions
          </h2>
          <AdminOrderTransitionButtons orderId={orderId} currentStatus={order.status} />
        </div>

        {/* Timeline */}
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-600" /> Complete Audit Trail
          </h3>
          <div className="space-y-2.5 border-l-2 border-slate-200 ml-2 pl-4 text-xs">
            {order.statusHistory.map((sh: any, i: number) => (
              <div key={i} className="relative">
                <span className="font-bold text-slate-800">{sh.status}</span>
                <span className="text-slate-400 text-[11px] ml-2">
                  by {sh.role} • {new Date(sh.changedAt).toLocaleString()}
                </span>
                {sh.note && <p className="text-slate-600 text-[11px] mt-0.5">{sh.note}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Ordered items */}
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Items Summary</h3>
          <div className="divide-y divide-slate-100">
            {order.items.map((it: any, idx: number) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-900">{it.name}</span>
                  {it.variant && <span className="text-slate-500"> ({it.variant})</span>}
                  <span className="text-slate-500"> × {it.quantity}</span>
                </div>
                <span className="font-bold text-slate-900">
                  ₹{(it.price * it.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
