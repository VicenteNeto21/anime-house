'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';

const STORAGE_KEY = 'ah_hide_cloudflare_dns_banner_v1';

export default function CloudflareDnsBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(STORAGE_KEY) === 'true';
      if (!dismissed) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Dica para liberar acesso aos players com Cloudflare 1.1.1.1"
      className="relative overflow-hidden rounded-2xl border border-orange-500/25 bg-gradient-to-r from-[#0b1222] via-slate-900/95 to-[#17120e] p-3.5 sm:p-4"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Fechar banner do 1.1.1.1"
        title="Fechar aviso"
        className="absolute top-2.5 right-2.5 z-10 w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800/80 border border-white/10 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pr-7">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex-shrink-0 rounded-xl overflow-hidden border border-orange-400/30 bg-[#0b1222]">
            <Image
              src="/images/mascot-dns.jpg"
              alt="Mascote Anime House recomendando o DNS 1.1.1.1"
              fill
              unoptimized
              className="object-cover"
              sizes="64px"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-300 text-[9px] font-black uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" />
                Acesso Liberado
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden md:inline">
                Cloudflare 1.1.1.1
              </span>
            </div>

            <p className="text-xs sm:text-sm font-black text-white leading-snug">
              Player bloqueado ou sem carregar? Baixe o <span className="text-orange-400">1.1.1.1</span> da Cloudflare!
            </p>
            <p className="text-[11px] text-slate-300/90 mt-0.5 leading-relaxed">
              Algumas operadoras bloqueiam servidores de vídeo no Brasil. O app gratuito 1.1.1.1 (PC e celular) libera o acesso aos players em segundos.
            </p>
          </div>
        </div>

        <a
          href="https://1.1.1.1/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-[11px] uppercase tracking-wider transition-colors flex-shrink-0"
        >
          <span>Baixar 1.1.1.1</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
