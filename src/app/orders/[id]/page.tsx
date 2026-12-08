import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import mongoose from "mongoose";
import { OrderUserActions } from "@/components/OrderUserActions";
import { ReviewFormModal } from "@/components/ReviewFormModal";
import { ArrowLeft, Clock, MapPin, Truck, CheckCircle2 } from "lucide-react";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const order = await Order.findById(id).lean();

  if (!order) {
    notFound();
  }

  // Ownership security check
  if (user.role !== "ADMIN" && order.user.toString() !== user.id) {
    notFound();
  }

  const orderId = order._id.toString();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <span className="text-xs text-slate-500">Order Reference</span>
            <h1 className="text-xl font-extrabold text-slate-900 font-mono">{order.orderNumber}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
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
              {order.status}
            </span>

            {/* User Cancel / Return Action Controls (Part E) */}
            <OrderUserActions
              orderId={orderId}
              currentStatus={order.status}
              deliveredAt={order.deliveredAt ? order.deliveredAt.toISOString() : undefined}
            />
          </div>
        </div>

        {/* Status Timeline History */}
        <div>
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-600" /> Status Timeline
          </h2>
          <div className="space-y-3 relative pl-6 border-l-2 border-slate-200 ml-2">
            {order.statusHistory.map((sh: any, idx: number) => (
              <div key={idx} className="relative">
                <span className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-indigo-600 ring-4 ring-white" />
                <div className="text-xs font-bold text-slate-800">{sh.status}</div>
                <div className="text-[11px] text-slate-500">
                  {new Date(sh.changedAt).toLocaleString()} • {sh.note || `Updated by ${sh.role}`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Items List */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Ordered Items</h2>
          <div className="space-y-4">
            {order.items.map((it: any, idx: number) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-lg bg-white overflow-hidden shrink-0 border border-slate-200">
                    {it.image && (
                      <Image src={it.image} alt={it.name} fill sizes="56px" className="object-cover" />
                    )}
                  </div>
                  <div>
                    <Link
                      href={`/products/${it.product.toString()}`}
                      className="font-semibold text-xs text-slate-900 hover:text-indigo-600 block"
                    >
                      {it.name}
                    </Link>
                    {it.variant && <span className="text-[11px] text-slate-500">Option: {it.variant} • </span>}
                    <span className="text-[11px] text-slate-500">Qty: {it.quantity}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-900">
                    ₹{(it.price * it.quantity).toLocaleString("en-IN")}
                  </span>
                  {/* Verified Purchase Review Form button if order is DELIVERED */}
                  {order.status === "DELIVERED" && (
                    <ReviewFormModal productId={it.product.toString()} productName={it.name} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Address & Payment Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2">
              <MapPin className="w-4 h-4 text-indigo-600" /> Shipping Address
            </h3>
            <p className="font-semibold text-slate-800">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </p>
            <p className="text-slate-500 mt-1">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
            <h3 className="font-bold text-slate-900 mb-2">Payment Details</h3>
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal:</span>
              <span className="font-semibold text-slate-800">₹{order.subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping:</span>
              <span className="font-semibold text-slate-800">
                {order.shippingFee === 0 ? "FREE" : `₹${order.shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-slate-900 text-sm">
              <span>Total Paid/Payable:</span>
              <span className="text-indigo-600">₹{order.total.toLocaleString("en-IN")}</span>
            </div>
            <span className="inline-block mt-2 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              Cash on Delivery (COD)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
