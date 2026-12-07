'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useChristmasTheme } from '@/hooks/useChristmasTheme';
import { Home, Compass, Search, Calendar, User } from 'lucide-react';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isActive: isChristmas } = useChristmasTheme();

  const accentText = isChristmas ? 'text-emerald-400' : 'text-blue-400';
  const accentBar = isChristmas ? 'bg-emerald-400' : 'bg-blue-500';
  const searchPill = isChristmas
    ? 'bg-emerald-500/20 text-emerald-400'
    : 'bg-blue-600/20 text-blue-400';

  const isHomeActive = pathname === '/' || pathname === '/home-v2';
  const isCatalogActive = pathname.startsWith('/lista') || pathname.startsWith('/generos');
  const isCalendarActive = pathname.startsWith('/calendario');
  const isProfileActive =
    pathname.startsWith('/perfil') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/configuracoes');

  const itemBase =
    'flex-1 flex flex-col items-center justify-center gap-1 min-h-[56px] relative text-[10px] font-bold tracking-wide transition-colors';

  return (
    <nav
      aria-label="Navegação inferior mobile"
      className={`lg:hidden fixed bottom-0 inset-x-0 z-[90] bg-[#05080f]/95 backdrop-blur-xl border-t pb-[env(safe-area-inset-bottom)] ${
        isChristmas ? 'border-emerald-500/20' : 'border-white/10'
      }`}
    >
      <div className="flex items-stretch justify-around h-16 max-w-lg mx-auto px-1">
        <Link
          href="/"
          className={`${itemBase} ${isHomeActive ? accentText : 'text-slate-400 hover:text-white'}`}
        >
          {isHomeActive && (
            <span className={`absolute top-0 w-7 h-0.5 rounded-full ${accentBar}`} />
          )}
          <Home className="w-5 h-5" />
          <span>Início</span>
        </Link>

        <Link
          href="/lista"
          className={`${itemBase} ${isCatalogActive ? accentText : 'text-slate-400 hover:text-white'}`}
        >
          {isCatalogActive && (
            <span className={`absolute top-0 w-7 h-0.5 rounded-full ${accentBar}`} />
          )}
          <Compass className="w-5 h-5" />
          <span>Catálogo</span>
        </Link>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('ah:open-search'))}
          aria-label="Abrir busca de animes"
          className={`${itemBase} text-slate-300 hover:text-white cursor-pointer`}
        >
          <span className={`w-9 h-7 rounded-full flex items-center justify-center ${searchPill}`}>
            <Search className="w-4 h-4" />
          </span>
          <span>Busca</span>
        </button>

        <Link
          href="/calendario"
          className={`${itemBase} ${isCalendarActive ? accentText : 'text-slate-400 hover:text-white'}`}
        >
          {isCalendarActive && (
            <span className={`absolute top-0 w-7 h-0.5 rounded-full ${accentBar}`} />
          )}
          <Calendar className="w-5 h-5" />
          <span>Calendário</span>
        </Link>

        <Link
          href={session?.user ? '/perfil' : '/login'}
          className={`${itemBase} ${isProfileActive ? accentText : 'text-slate-400 hover:text-white'}`}
        >
          {isProfileActive && (
            <span className={`absolute top-0 w-7 h-0.5 rounded-full ${accentBar}`} />
          )}
          <User className="w-5 h-5" />
          <span>Perfil</span>
        </Link>
      </div>
    </nav>
  );
}
