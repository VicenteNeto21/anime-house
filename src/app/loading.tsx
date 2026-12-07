export default function Loading() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center gap-3 bg-[#05080f] px-4">
      <div className="w-10 h-10 rounded-full border-3 border-blue-500 border-t-transparent animate-spin" />
      <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
        Carregando...
      </p>
    </div>
  );
}
