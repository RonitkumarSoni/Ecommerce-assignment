export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-6">
      <div className="h-6 w-32 bg-slate-200 rounded-lg"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-slate-200 rounded-2xl"></div>
        <div className="space-y-4">
          <div className="h-8 bg-slate-200 rounded-lg w-3/4"></div>
          <div className="h-6 bg-slate-200 rounded-lg w-1/4"></div>
          <div className="h-24 bg-slate-200 rounded-lg"></div>
          <div className="h-10 bg-slate-200 rounded-xl w-1/2"></div>
        </div>
      </div>
    </div>
  );
}
