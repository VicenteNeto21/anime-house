'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('ROUTE_ERROR_BOUNDARY:', error);
  }, [error]);

  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-[#05080f] px-4 py-20">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-slate-900/60 p-7 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-black uppercase tracking-tight text-white">
            Ops, algo travou ao carregar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            A conexão ou uma fonte externa demorou para responder. Recarregue a página para tentar novamente.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              reset();
              window.location.reload();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Recarregar Página
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-bold transition-colors"
          >
            <Home className="w-4 h-4" />
            Início
          </Link>
        </div>
      </div>
    </main>
  );
}
