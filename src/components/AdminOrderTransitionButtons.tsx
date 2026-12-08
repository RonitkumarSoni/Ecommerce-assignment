"use client";

import { useState } from "react";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { OrderStatus } from "@/models/Order";
import { ALLOWED_TRANSITIONS } from "@/lib/order-status";
import { Loader2 } from "lucide-react";

export function AdminOrderTransitionButtons({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const possibleTransitions = (ALLOWED_TRANSITIONS[currentStatus] || []).filter((t) =>
    t.allowedRoles.includes("ADMIN")
  );

  const executeTransition = async (toStatus: OrderStatus, noteText?: string) => {
    setLoading(true);
    setError("");

    const res = await updateOrderStatusAction(orderId, toStatus, noteText);
    if (res.success) {
      setActiveModal(null);
      setReason("");
      window.location.reload();
    } else {
      setError(res.message || "Failed to update status.");
      setLoading(false);
    }
  };

  if (possibleTransitions.length === 0) {
    return (
      <p className="text-xs text-slate-500">
        Terminal status. No further state transitions allowed for this order.
      </p>
    );
  }

  return (
    <div>
      {error && <p className="text-xs text-rose-600 font-semibold mb-2">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {possibleTransitions.map((t) => (
          <button
            key={t.to}
            type="button"
            disabled={loading}
            onClick={() => {
              if (t.requiresReason) {
                setActiveModal(t.to);
              } else {
                executeTransition(t.to);
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              t.to === "CONFIRMED"
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : t.to === "SHIPPED"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : t.to === "DELIVERED"
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : t.to === "RETURNED"
                ? "bg-purple-600 text-white hover:bg-purple-700"
                : "bg-rose-600 text-white hover:bg-rose-700"
            }`}
          >
            Mark as {t.to}
          </button>
        ))}
      </div>

      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="font-bold text-sm text-slate-900">
              Confirm Status Update: {activeModal}
            </h3>
            <p className="text-xs text-slate-500">
              This action requires an explanation note for audit compliance.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Audit Note</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason or courier tracking information..."
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => executeTransition(activeModal, reason)}
                className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save & Transition
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
