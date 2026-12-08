import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { CheckCircle2, ArrowRight } from "lucide-react";
import mongoose from "mongoose";
import { notFound } from "next/navigation";

export default async function OrderSuccessPage({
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

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Order Placed Successfully!</h1>
          <p className="text-xs text-slate-500 mt-1">Thank you for ordering with Zenith Store.</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Order Number:</span>
            <span className="font-bold text-slate-900 font-mono">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Method:</span>
            <span className="font-semibold text-slate-900">Cash on Delivery (COD)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Status:</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
              {order.status}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
            <span>Total Payable:</span>
            <span className="text-indigo-600">₹{order.total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href={`/orders/${id}`}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1"
          >
            Track My Order <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/products"
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
