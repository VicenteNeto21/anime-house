export default function LoadingHomeV2() {
  return (
    <div className="min-h-screen bg-[#05080f] pt-20 pb-20">
      <div className="container mx-auto px-4 lg:px-8 space-y-6">
        <div className="h-[420px] rounded-3xl bg-slate-900/70 border border-white/10 animate-pulse" />
        <div className="flex gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 w-36 rounded-2xl bg-slate-900/60 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-slate-900/60 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
