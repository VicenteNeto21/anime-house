'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { Anime, AniListAPI } from '@/lib/api';
import {
  Search,
  Loader2,
  ChevronRight,
  Compass,
  Camera,
  Flame,
  Calendar,
  Tags,
  Newspaper,
  User,
  X,
  Gift,
  Settings,
} from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ANIME_SYNONYMS: Record<string, string> = {
  snk: 'Shingeki no Kyojin',
  aot: 'Attack on Titan',
  kny: 'Kimetsu no Yaiba',
  bnha: 'Boku no Hero Academia',
  mha: 'My Hero Academia',
  jjk: 'Jujutsu Kaisen',
  csm: 'Chainsaw Man',
  tensura: 'Tensei shitara Slime Datta Ken',
  slime: 'Tensei shitara Slime Datta Ken',
  danmachi: 'Dungeon ni Deai wo Motomeru',
  oregairu: 'Yahari Ore no Seishun Love Comedy',
  konosuba: 'Kono Subarashii Sekai ni Shukufuku wo',
  fmab: 'Fullmetal Alchemist Brotherhood',
  opm: 'One Punch Man',
  sao: 'Sword Art Online',
  rezero: 'Re:Zero kara Hajimeru Isekai Seikatsu',
  'blue box': 'Ao no Hako',
  frieren: 'Sousou no Frieren',
};

const QUICK_ROUTES = [
  { href: '/lista', label: 'Catálogo de Animes', icon: Compass },
  { href: '/buscar-cena', label: 'Buscar por Cena (Print)', icon: Camera },
  { href: '/lista?sort=POPULARITY_DESC', label: 'Top 100 Populares', icon: Flame },
  { href: '/calendario', label: 'Calendário Semanal', icon: Calendar },
  { href: '/generos', label: 'Explorar Gêneros', icon: Tags },
  { href: '/noticias', label: 'Portal de Notícias', icon: Newspaper },
  { href: '/perfil', label: 'Minha Biblioteca', icon: User },
  { href: '/natal', label: 'Natal & Ano Novo', icon: Gift },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
];

const QUICK_GENRES = ['Action', 'Romance', 'Fantasy', 'Comedy', 'Sci-Fi', 'Drama'];

function expandSearchQuery(raw: string): string {
  const normalized = raw.trim().toLowerCase();
  return ANIME_SYNONYMS[normalized] || raw.trim();
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const effectiveQuery = expandSearchQuery(q);
      const data = await AniListAPI.search(effectiveQuery);
      setResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(query);
    }, 400);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const navigateTo = (href: string) => {
    router.push(href);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-lg flex items-start justify-center pt-3 sm:pt-24 px-3 sm:px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette e Busca"
    >
      <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <Command
          shouldFilter={false}
          className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden"
        >
          {/* Input Header */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
            {loading ? (
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin shrink-0" />
            ) : (
              <Search className="w-5 h-5 text-blue-500 shrink-0" />
            )}
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Buscar animes, apelidos (ex: snk, jjk) ou navegar..."
              className="w-full bg-transparent border-none text-base text-white placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar busca"
              className="sm:hidden flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
            <kbd className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-bold text-slate-400 bg-slate-800 border border-white/10 rounded-md">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[75dvh] sm:max-h-[62vh] overflow-y-auto overscroll-contain p-3 space-y-4">
            {query.trim() && !loading && results.length === 0 && (
              <Command.Empty className="py-10 text-center text-sm text-slate-500">
                Nenhum anime encontrado para &ldquo;{query}&rdquo;.
              </Command.Empty>
            )}

            {/* Anime Search Results */}
            {results.length > 0 && (
              <Command.Group
                heading="Animes Encontrados"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-slate-500"
              >
                <div className="space-y-1.5">
                  {results.map((anime) => (
                    <Command.Item
                      key={anime.id}
                      value={String(anime.id)}
                      onSelect={() => navigateTo(`/anime/${anime.id}`)}
                      className="flex items-center gap-3.5 p-2.5 rounded-xl border border-transparent data-[selected=true]:bg-slate-800/80 data-[selected=true]:border-blue-500/40 hover:bg-slate-800/70 transition-colors cursor-pointer"
                    >
                      <div className="relative w-11 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-800">
                        <Image
                          src={anime.poster}
                          alt={anime.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{anime.title}</p>
                        <p className="text-[10px] font-black uppercase tracking-wider text-blue-400 mt-0.5">
                          {anime.format} • {anime.year} • {anime.episodes} EPS
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                    </Command.Item>
                  ))}
                </div>
              </Command.Group>
            )}

            {/* Quick Navigation */}
            {!query.trim() && (
              <>
                <Command.Group
                  heading="Atalhos Rápidos"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-slate-500"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {QUICK_ROUTES.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.href}
                          value={item.label}
                          onSelect={() => navigateTo(item.href)}
                          className="flex items-center gap-3 min-h-[44px] px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/5 data-[selected=true]:bg-blue-600/15 data-[selected=true]:border-blue-500/40 hover:bg-white/5 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
                        >
                          <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>{item.label}</span>
                        </Command.Item>
                      );
                    })}
                  </div>
                </Command.Group>

                <Command.Group
                  heading="Explorar Gêneros"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-slate-500"
                >
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {QUICK_GENRES.map((genre) => (
                      <Command.Item
                        key={genre}
                        value={genre}
                        onSelect={() =>
                          navigateTo(`/lista?genre=${encodeURIComponent(genre)}`)
                        }
                        className="inline-flex items-center min-h-[38px] px-3.5 py-2 rounded-lg bg-slate-800/80 border border-white/5 data-[selected=true]:bg-blue-600 data-[selected=true]:text-white hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer transition-colors"
                      >
                        {genre}
                      </Command.Item>
                    ))}
                  </div>
                </Command.Group>
              </>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
