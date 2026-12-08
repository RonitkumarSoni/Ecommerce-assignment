export default function StaticAboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
      <h1 className="text-3xl font-extrabold">About STRIDE</h1>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        STRIDE is a full-stack Next.js e-commerce platform built to demonstrate advanced App Router concepts, server actions, state management with Zustand, and a complete order management workflow with MongoDB.
      </p>
      <div className="p-6 bg-white dark:bg-slate-900/80 rounded-2xl border border-blue-100 dark:border-slate-800 space-y-3 text-xs">
        <h3 className="font-bold text-sm">Key Technologies</h3>
        <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
          <li>Next.js App Router (TypeScript, Tailwind CSS)</li>
          <li>MongoDB Atlas & Mongoose Models</li>
          <li>Auth.js (NextAuth) Session Management & RBAC</li>
          <li>Zustand with LocalStorage Persistence</li>
          <li>Order Ledger & Status Transition State Machine</li>
        </ul>
      </div>
    </div>
  );
}
