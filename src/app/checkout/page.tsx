"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCartStore } from "@/lib/stores/cart.store";
import { placeOrderAction } from "@/actions/order.actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  addressLine: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().min(6, "Valid 6-digit Pincode is required"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="max-w-4xl mx-auto py-16 text-center text-slate-500 dark:text-slate-400">Preparing checkout...</div>;
  }

  const subtotal = getSubtotal();
  const shippingFee = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shippingFee;

  const onSubmit = async (data: CheckoutFormData) => {
    setServerError("");
    setIsSubmitting(true);

    try {
      const res = await placeOrderAction(data);
      if (res.success && res.orderId) {
        clearCart();
        router.push(`/orders/${res.orderId}/success`);
      } else {
        setServerError(res.message || "Failed to place order.");
      }
    } catch {
      setServerError("An error occurred while placing your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      {serverError && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm">
          <h2 className="text-base font-bold mb-4 pb-2 border-b border-blue-50 dark:border-slate-800">
            Delivery Address
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} id="checkout-form" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  {...register("fullName")}
                  className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Rahul Sharma"
                />
                {errors.fullName && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  {...register("phone")}
                  className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="9876543210"
                />
                {errors.phone && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.phone.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" htmlFor="addressLine">House No., Street, Area</label>
              <input
                id="addressLine"
                {...register("addressLine")}
                className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder="Flat 302, Green Valley Apartments, MG Road"
              />
              {errors.addressLine && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.addressLine.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="city">City</label>
                <input
                  id="city"
                  {...register("city")}
                  className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Mumbai"
                />
                {errors.city && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.city.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="state">State</label>
                <input
                  id="state"
                  {...register("state")}
                  className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Maharashtra"
                />
                {errors.state && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.state.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  {...register("pincode")}
                  className="w-full px-3 py-2 text-xs border border-blue-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="400001"
                />
                {errors.pincode && <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{errors.pincode.message}</p>}
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-blue-50 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2">Payment Method</h3>
              <div className="p-3 rounded-xl border-2 border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span className="text-xs font-bold">Cash On Delivery (COD)</span>
                </div>
                <span className="text-[11px] text-blue-700 dark:text-blue-400 font-semibold">Pay upon doorstep receipt</span>
              </div>
            </div>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-sm h-fit space-y-4">
          <h2 className="text-base font-bold border-b border-blue-50 dark:border-slate-800 pb-3">
            Items in Order ({items.length})
          </h2>

          <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
            {items.map((it) => (
              <div key={`${it.productId}_${it.variant || ""}`} className="flex items-center gap-3 text-xs">
                <div className="relative w-12 h-12 rounded-lg bg-blue-50/50 dark:bg-slate-800 overflow-hidden shrink-0">
                  {it.image && <Image src={it.image} alt={it.name} fill sizes="48px" className="object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{it.name}</p>
                  <p className="text-slate-500 dark:text-slate-400">Qty: {it.quantity}</p>
                </div>
                <div className="font-bold">₹{(it.price * it.quantity).toLocaleString("en-IN")}</div>
              </div>
            ))}
          </div>

          <div className="border-t border-blue-50 dark:border-slate-800 pt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">{shippingFee === 0 ? "FREE" : `₹${shippingFee}`}</span>
            </div>
            <div className="border-t border-blue-50 dark:border-slate-800 pt-2 flex justify-between text-sm font-bold">
              <span>Grand Total</span>
              <span className="text-blue-700 dark:text-blue-400">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting || items.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0a1628] dark:bg-blue-600 hover:bg-blue-900 dark:hover:bg-blue-500 text-white font-semibold text-xs shadow-md disabled:opacity-50 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Placing Order...
              </>
            ) : (
              <>
                Confirm & Place Order <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
