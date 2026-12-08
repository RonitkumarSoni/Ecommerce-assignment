"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl border border-slate-200 text-center shadow-sm">
      <h2 className="text-xl font-bold text-rose-600 mb-2">Something went wrong!</h2>
      <p className="text-xs text-slate-500 mb-6">
        {error.message || "Could not load products. Please try again."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
      >
        Try Again
      </button>
    </div>
  );
}
