export default function StaticContactPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 space-y-6">
      <h1 className="text-3xl font-extrabold">Contact STRIDE Support</h1>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Have questions regarding orders, deliveries, or products? Our team is here to help.
      </p>
      <div className="bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 space-y-4 text-xs">
        <div>
          <label className="block font-semibold mb-1">Email</label>
          <p className="font-mono text-slate-800 dark:text-slate-200">support@stride.studio</p>
        </div>
        <div>
          <label className="block font-semibold mb-1">Customer Service Hotline</label>
          <p className="font-mono text-slate-800 dark:text-slate-200">+91 1800-STRIDE-00</p>
        </div>
        <div>
          <label className="block font-semibold mb-1">Hours</label>
          <p className="text-slate-600 dark:text-slate-400">Monday - Saturday (9:00 AM - 7:00 PM IST)</p>
        </div>
      </div>
    </div>
  );
}
