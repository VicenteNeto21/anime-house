export default function LoadingPlayer() {
  return (
    <div className="min-h-screen bg-[#06080e] pt-20 pb-20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="h-5 w-56 bg-slate-800/70 rounded animate-pulse mb-4" />
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-4">
            <div className="w-full aspect-video rounded-2xl bg-slate-900/80 border border-white/10 animate-pulse" />
            <div className="h-14 rounded-2xl bg-slate-900/60 border border-white/5 animate-pulse" />
            <div className="h-32 rounded-2xl bg-slate-900/40 border border-white/5 animate-pulse" />
          </div>
          <div className="hidden lg:block w-80 xl:w-96 h-[520px] rounded-2xl bg-slate-900/50 border border-white/5 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
