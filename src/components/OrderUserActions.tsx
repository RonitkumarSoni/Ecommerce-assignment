"use client";

import { useState } from "react";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { OrderStatus } from "@/models/Order";
import { Loader2 } from "lucide-react";

export function OrderUserActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [reasonModal, setReasonModal] = useState<"CANCEL" | "RETURN" | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const canCancel = currentStatus === "PENDING" || currentStatus === "CONFIRMED";

  let canReturn = false;
  if (currentStatus === "DELIVERED" && deliveredAt) {
    const daysSince = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
    canReturn = daysSince <= 7;
  }

  const handleActionConfirm = async () => {
    if (!reason.trim()) {
      setError("Please provide a brief reason.");
      return;
    }

    setLoading(true);
    setError("");

    const targetStatus = reasonModal === "CANCEL" ? "CANCELLED" : "RETURN_REQUESTED";
    const res = await updateOrderStatusAction(orderId, targetStatus, reason);

    if (res.success) {
      setReasonModal(null);
      setReason("");
      window.location.reload();
    } else {
      setError(res.message || "Action failed.");
      setLoading(false);
    }
  };

  if (!canCancel && !canReturn) return null;

  return (
    <div>
      {canCancel && (
        <button
          type="button"
          onClick={() => setReasonModal("CANCEL")}
          className="px-3 py-1.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer transition-colors"
        >
          Cancel Order
        </button>
      )}

      {canReturn && (
        <button
          type="button"
          onClick={() => setReasonModal("RETURN")}
          className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-700 hover:bg-amber-50 text-xs font-semibold cursor-pointer transition-colors"
        >
          Request Return (7 Days)
        </button>
      )}

      {/* Confirmation & Reason Modal */}
      {reasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="font-bold text-sm text-slate-900">
              {reasonModal === "CANCEL" ? "Confirm Order Cancellation" : "Request Order Return"}
            </h3>
            <p className="text-xs text-slate-500">
              {reasonModal === "CANCEL"
                ? "Are you sure you want to cancel this order? Product stock will be returned."
                : "Eligible within 7 days of delivery. Our support team will review your request."}
            </p>

            {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for cancellation or return..."
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleActionConfirm}
                className="px-4 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
