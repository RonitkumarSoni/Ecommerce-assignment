export default function StaticTermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
      <h1 className="text-3xl font-extrabold">Terms & Conditions</h1>
      <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        <p>
          Welcome to STRIDE. By accessing or using our website, you agree to comply with and be bound by the following terms.
        </p>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">1. Cash On Delivery (COD)</h3>
        <p>
          Payments for all placed orders are collected upon physical delivery at the customer shipping address.
        </p>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">2. Return & Refund Policy</h3>
        <p>
          Delivered items can be returned within 7 days of verified delivery. Returned items are inspected before return approval.
        </p>
      </div>
    </div>
  );
}
