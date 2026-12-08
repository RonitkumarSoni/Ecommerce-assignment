export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-16 bg-white rounded-2xl border border-slate-200"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <div className="w-full h-48 bg-slate-200 rounded-xl"></div>
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
            <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
