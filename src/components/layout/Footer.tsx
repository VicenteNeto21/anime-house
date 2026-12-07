'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useChristmasTheme } from '@/hooks/useChristmasTheme';

export default function Footer() {
  const { isActive: isChristmas } = useChristmasTheme();
  const linkHoverClass = isChristmas ? 'hover:text-emerald-400' : 'hover:text-blue-400';

  return (
    <footer
      className={`bg-slate-950 pt-12 sm:pt-16 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10 border-t ${
        isChristmas ? 'border-emerald-500/20' : 'border-white/5'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 text-left">
          {/* Marca */}
          <div className="sm:col-span-2 md:col-span-5">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Link href="/" className="font-display text-2xl font-black uppercase text-white">
                ANIME<span className={isChristmas ? 'text-red-400' : 'text-blue-500'}>HOUSE</span>
              </Link>
              {isChristmas && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Edição de Natal • Até 25/12
                </span>
              )}
            </div>
            <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
              O seu portal informativo, editorial e catálogo completo de animes, notícias, trilhas sonoras e calendário de lançamentos.
            </p>
          </div>

          {/* Explorar */}
          <div className="md:col-span-2">
            <h4 className="font-bold mb-4 text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Explorar
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm font-medium">
              <li>
                <Link href="/" className={`${linkHoverClass} transition-colors`}>
                  Início
                </Link>
              </li>
              <li>
                <Link href="/lista" className={`${linkHoverClass} transition-colors`}>
                  Lista de Animes
                </Link>
              </li>
              <li>
                <Link href="/generos" className={`${linkHoverClass} transition-colors`}>
                  Gêneros
                </Link>
              </li>
              <li>
                <Link href="/calendario" className={`${linkHoverClass} transition-colors`}>
                  Calendário
                </Link>
              </li>
            </ul>
          </div>

          {/* Recursos */}
          <div className="md:col-span-2">
            <h4 className="font-bold mb-4 text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Recursos
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm font-medium">
              <li>
                <Link href="/noticias" className={`${linkHoverClass} transition-colors`}>
                  Notícias
                </Link>
              </li>
              <li>
                <Link href="/buscar-cena" className={`${linkHoverClass} transition-colors`}>
                  Buscar por Cena
                </Link>
              </li>
              <li>
                <Link
                  href="/lista?sort=POPULARITY_DESC"
                  className={`${linkHoverClass} transition-colors`}
                >
                  Top 100
                </Link>
              </li>
              <li>
                <Link href="/configuracoes" className={`${linkHoverClass} transition-colors`}>
                  Configurações
                </Link>
              </li>
            </ul>
          </div>

          {/* Institucional */}
          <div className="md:col-span-3">
            <h4 className="font-bold mb-4 text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Institucional
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm font-medium">
              <li>
                <Link href="/sobre" className={`${linkHoverClass} transition-colors`}>
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className={`${linkHoverClass} transition-colors`}>
                  Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className={`${linkHoverClass} transition-colors`}>
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/dmca" className={`${linkHoverClass} transition-colors`}>
                  DMCA
                </Link>
              </li>
              <li>
                <Link href="/versoes" className={`${linkHoverClass} transition-colors`}>
                  Versões do Site
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col items-center gap-5 text-center">
          <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
            Portal estritamente informativo e editorial. Não hospedamos nem distribuímos arquivos de vídeo — todos os links para assistir direcionam exclusivamente para plataformas oficiais licenciadas.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 bg-white/[0.03] px-5 py-2.5 rounded-full border border-white/5 grayscale hover:grayscale-0 transition-all group">
            <span
              className={`text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors ${
                isChristmas ? 'group-hover:text-emerald-400' : 'group-hover:text-blue-400'
              }`}
            >
              Dados via
            </span>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://anilist.co"
                target="_blank"
                rel="noopener noreferrer"
                title="AniList"
                className="opacity-80 hover:opacity-100 hover:scale-110 transition-all"
              >
                <Image src="https://anilist.co/img/icons/icon.svg" alt="AniList" width={18} height={18} />
              </a>
              <a
                href="https://myanimelist.net"
                target="_blank"
                rel="noopener noreferrer"
                title="MyAnimeList"
                className="opacity-80 hover:opacity-100 hover:scale-110 transition-all"
              >
                <Image
                  src="https://cdn.myanimelist.net/images/favicon.ico"
                  alt="MyAnimeList"
                  width={16}
                  height={16}
                  className="brightness-125 rounded-sm"
                />
              </a>
              <a
                href="https://jikan.moe"
                target="_blank"
                rel="noopener noreferrer"
                title="Jikan API"
                className="inline-flex items-center opacity-80 hover:opacity-100 hover:scale-110 transition-all"
              >
                <Image
                  src="https://www.google.com/s2/favicons?domain=jikan.moe&sz=64"
                  alt="Jikan API"
                  width={16}
                  height={16}
                  unoptimized
                  className="rounded-sm"
                />
              </a>
              <a
                href="https://kitsu.io"
                target="_blank"
                rel="noopener noreferrer"
                title="Kitsu"
                className="opacity-80 hover:opacity-100 hover:scale-110 transition-all"
              >
                <Image src="https://kitsu.io/favicon.ico" alt="Kitsu" width={16} height={16} className="rounded-sm" />
              </a>
              <a
                href="https://www.themoviedb.org"
                target="_blank"
                rel="noopener noreferrer"
                title="TMDB"
                className="opacity-80 hover:opacity-100 hover:scale-110 transition-all"
              >
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/8/89/Tmdb.new.logo.svg"
                  alt="TMDB"
                  width={56}
                  height={10}
                  className="h-2.5 w-auto"
                />
              </a>
              <a
                href="https://github.com/Fribb/anime-lists"
                target="_blank"
                rel="noopener noreferrer"
                title="Fribb Anime Lists (GitHub)"
                className="inline-flex items-center text-slate-300 opacity-80 hover:opacity-100 hover:text-white hover:scale-110 transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          <span className="text-slate-500 text-[11px] font-medium">
            © 2026 Anime House • Todos os direitos reservados.
          </span>
        </div>
      </div>
    </footer>
  );
}
