import { NewsCardSkeleton } from '@/components/ui/Skeleton';

export default function NewsLoading() {
  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="h-5 w-32 bg-slate-800/70 rounded animate-pulse mb-5" />
        <div className="h-44 rounded-3xl bg-slate-900/70 border border-white/10 animate-pulse mb-8" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
