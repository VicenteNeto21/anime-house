'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('ah_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const updateConsent = (status: 'accepted' | 'rejected') => {
    localStorage.setItem('ah_cookie_consent', status);
    window.dispatchEvent(new CustomEvent('ah:cookie-consent-updated', { detail: status }));
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Aviso de cookies"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 space-y-3.5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center">
            <Cookie className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Usamos cookies para salvar suas preferências e exibir anúncios. Veja nossa{' '}
            <Link href="/privacidade" className="text-blue-400 hover:underline font-semibold">
              Política de Privacidade
            </Link>
            .
          </p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => updateConsent('rejected')}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Apenas essenciais
          </button>
          <button
            type="button"
            onClick={() => updateConsent('accepted')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Aceitar
          </button>
        </div>
      </div>
    </aside>
  );
}
