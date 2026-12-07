'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useHotkeys } from 'react-hotkeys-hook';
import { ButtonLink } from '@/components/ui/Button';

const SearchModal = dynamic(() => import('@/components/search/SearchModal'), {
  ssr: false,
});
import { useSession, signOut } from 'next-auth/react';
import { useChristmasTheme } from '@/hooks/useChristmasTheme';
import NotificationsBell from '@/components/layout/NotificationsBell';
import {
  Search,
  User,
  ChevronDown,
  Settings,
  LogOut,
  LogIn,
  Menu,
  X,
  Home,
  Newspaper,
  List,
  Tags,
  Calendar,
  Camera,
  Gift,
} from 'lucide-react';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const { data: session, status } = useSession();
  const { isActive: isChristmas } = useChristmasTheme();

  const user = session?.user
    ? {
        name: session.user.name,
        avatar: { large: session.user.image || 'https://placehold.co/100x100/0a0f1c/ffffff?text=User' },
        provider: (session as { provider?: unknown }).provider,
      }
    : null;

  useHotkeys(
    'mod+k',
    () => setIsSearchOpen((prev) => !prev),
    { preventDefault: true, enableOnFormTags: true }
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  const desktopLinks = [
    { href: '/', label: 'Início' },
    { href: '/noticias', label: 'Notícias' },
    { href: '/lista', label: 'Lista de Animes' },
    { href: '/generos', label: 'Gêneros' },
    { href: '/calendario', label: 'Calendário' },
    { href: '/buscar-cena', label: 'Buscar Cena' },
    { href: '/natal', label: 'Natal & Ano Novo' },
  ];

  const mobileNavLinks = [
    { href: '/', label: 'Início', icon: Home },
    { href: '/noticias', label: 'Notícias', icon: Newspaper },
    { href: '/lista', label: 'Lista de Animes', icon: List },
    { href: '/generos', label: 'Gêneros', icon: Tags },
    { href: '/calendario', label: 'Calendário', icon: Calendar },
    { href: '/buscar-cena', label: 'Buscar Cena', icon: Camera },
    { href: '/natal', label: 'Natal & Ano Novo', icon: Gift },
    ...(user
      ? [{ href: '/perfil', label: 'Meu Perfil', icon: User }]
      : [{ href: '/login', label: 'Entrar / Criar Conta', icon: LogIn }]),
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] bg-[#0a0f1c]/90 backdrop-blur-md border-b pt-[env(safe-area-inset-top)] transition-colors ${
          isChristmas ? 'border-emerald-500/25' : 'border-white/5'
        }`}
      >
        <div className="container mx-auto h-16 flex items-center justify-between gap-2 px-3 sm:px-4 lg:px-8">
          <div className="flex items-center gap-4 lg:gap-10 min-w-0">
            <Link href="/" className="relative flex items-center gap-1.5 group">
              <span className="relative inline-block font-display text-xl md:text-2xl font-black uppercase text-white leading-none">
                {isChristmas && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 24"
                    className="pointer-events-none absolute -top-[11px] -left-[2px] md:-top-[13px] md:-left-[1px] w-5 h-4 md:w-6 md:h-[19px] -rotate-6 drop-shadow"
                    fill="none"
                  >
                    <path
                      d="M4 17C5 9 11 3 18 4.5C22.5 5.5 25.5 8.5 26 11L21 17H4Z"
                      fill="#ef4444"
                    />
                    <circle cx="26.5" cy="11.5" r="3" fill="#ffffff" />
                    <rect x="2.5" y="15.5" width="20" height="4.5" rx="2.25" fill="#ffffff" />
                  </svg>
                )}
                ANIME
              </span>
              <span
                className={`font-display text-xl md:text-2xl font-black uppercase leading-none transition-colors ${
                  isChristmas
                    ? 'text-red-400 group-hover:text-emerald-400'
                    : 'text-[#3b82f6] group-hover:text-blue-400'
                }`}
              >
                HOUSE
              </span>
            </Link>

            {isChristmas && (
              <Link
                href="/natal"
                className="hidden sm:inline-flex items-center px-2.5 py-0.5 -ml-4 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[9px] font-black uppercase tracking-widest text-emerald-300 transition-colors"
                title="Abrir Especial de Natal & Fim de Ano"
              >
                Natal
              </Link>
            )}

            <div className="hidden lg:flex items-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-400">
              {desktopLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors ${
                    pathname === link.href
                      ? isChristmas
                        ? 'text-emerald-400'
                        : 'text-[#3b82f6]'
                      : 'hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-4 md:gap-5 shrink-0">
            <div className="flex items-center gap-1 sm:gap-3 md:border-r border-white/10 md:pr-4">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center justify-center sm:justify-start gap-2 w-10 h-10 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Abrir busca de animes (Ctrl+K)"
              >
                <Search className="w-4 h-4" />
                <span className="hidden md:inline text-[11px] font-medium text-slate-500">
                  Ctrl+K
                </span>
              </button>
              <NotificationsBell />
            </div>

            {status === 'loading' ? (
              <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 sm:gap-3 p-1 sm:pr-3 rounded-full bg-white/5 hover:bg-white/10 transition-all cursor-pointer border border-white/5 relative z-[110]"
                  aria-label="Menu do usuário"
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="relative w-8 h-8 rounded-full overflow-hidden border border-blue-500/50 bg-slate-800 flex items-center justify-center">
                    {user?.avatar?.large ? (
                      <Image
                        src={user.avatar.large}
                        alt={user?.name || 'User'}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    ) : (
                      <User className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <span className="text-[10px] font-black uppercase text-white tracking-widest hidden md:block">
                    {user?.name || 'User'}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isUserMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[105] bg-transparent"
                      onClick={() => setIsUserMenuOpen(false)}
                    />

                    <div className="absolute right-0 mt-3 w-48 bg-slate-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl py-2 z-[110]">
                      <div className="px-4 py-3 border-b border-white/5 mb-2">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Conectado como</p>
                        <p className="text-xs font-bold text-white truncate">{user.name}</p>
                      </div>
                      <Link
                        href="/perfil"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-[10px] font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                      >
                        <User className="w-3.5 h-3.5" />
                        Meu Perfil
                      </Link>
                      <Link
                        href="/configuracoes"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-[10px] font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Configurações
                      </Link>
                      <div className="h-px bg-white/5 my-2"></div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] font-bold text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sair da Conta
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <ButtonLink
                href="/login"
                variant="primary"
                size="sm"
                className="px-2.5 sm:px-4 sm:py-2 sm:text-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Entrar</span>
              </ButtonLink>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[99] bg-[#0a0f1c]/98 backdrop-blur-xl lg:hidden overflow-y-auto">
          <div className="flex flex-col items-center justify-center min-h-full gap-4 px-6 pt-20 pb-10">
            {mobileNavLinks.map((link) => {
              const IconComp = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-4 min-h-[44px] px-4 py-2 text-lg font-black uppercase tracking-widest transition-colors ${
                    pathname === link.href ? 'text-[#3b82f6]' : 'text-slate-300 hover:text-blue-400'
                  }`}
                >
                  <IconComp className="w-5 h-5 text-blue-500" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {isSearchOpen && (
        <SearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      )}
    </>
  );
}
