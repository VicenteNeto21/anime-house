export default function LoadingNatal() {
  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-20">
      <div className="container mx-auto px-4 lg:px-8 space-y-8">
        <div className="h-5 w-44 bg-slate-800/70 rounded animate-pulse" />
        <div className="h-44 rounded-3xl bg-slate-900/70 border border-white/10 animate-pulse" />
        <div className="h-48 rounded-3xl bg-slate-900/55 border border-white/10 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-slate-900/70 border border-white/5 animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  );
}
