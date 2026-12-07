export default function LoadingGeneros() {
  return (
    <main className="pt-24 pb-20 container mx-auto px-4 lg:px-8">
      <div className="h-5 w-32 bg-slate-800/70 rounded animate-pulse mb-6" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/70 animate-pulse" />
          <div className="space-y-2">
            <div className="h-7 w-52 bg-slate-800/70 rounded-lg animate-pulse" />
            <div className="h-4 w-72 bg-slate-800/50 rounded animate-pulse" />
          </div>
        </div>
        <div className="h-10 w-full md:w-72 bg-slate-800/70 rounded-xl animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-44 rounded-3xl bg-slate-900/70 border border-white/5 animate-pulse" />
        ))}
      </div>
    </main>
  );
}
