export default function LoadingCalendario() {
  return (
    <main className="container mx-auto px-4 lg:px-8 pt-24 pb-20">
      <div className="h-5 w-36 bg-slate-800/70 rounded animate-pulse mb-5" />
      <div className="h-44 rounded-3xl bg-slate-900/70 border border-white/10 animate-pulse mb-8" />
      <div className="grid grid-cols-7 gap-2 mb-6">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-slate-900/70 border border-white/5 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] rounded-2xl bg-slate-900/70 border border-white/5 animate-pulse" />
        ))}
      </div>
    </main>
  );
}
