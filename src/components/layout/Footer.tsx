import Link from 'next/link';
import Image from 'next/image';
import { MessageSquare } from 'lucide-react';

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-slate-950 pt-20 pb-10 border-t border-white/5 pb-[env(safe-area-inset-bottom)]">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-12 text-left">
          <div className="sm:col-span-2">
            <span className="font-display text-2xl font-black uppercase mb-6 block text-white">
              ANIME<span className="text-blue-500">HOUSE</span>
            </span>
            <p className="text-slate-400 max-w-sm mb-8 text-sm leading-relaxed">
              O seu portal informativo, editorial e catálogo completo de animes, notícias, trilhas sonoras e calendário de lançamentos.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-11 h-11 flex items-center justify-center bg-slate-900 hover:bg-blue-600 transition-all rounded-full text-white border border-white/5"
                aria-label="Instagram oficial"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-11 h-11 flex items-center justify-center bg-slate-900 hover:bg-blue-600 transition-all rounded-full text-white border border-white/5"
                aria-label="Twitter oficial"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-11 h-11 flex items-center justify-center bg-slate-900 hover:bg-blue-600 transition-all rounded-full text-white border border-white/5"
                aria-label="Servidor no Discord"
              >
                <MessageSquare className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-[10px] uppercase tracking-[0.2em] text-slate-400">Navegação</h4>
            <ul className="space-y-4 text-slate-400 text-sm font-medium">
              <li><Link href="/" className="hover:text-blue-500 transition-colors">Início</Link></li>
              <li><Link href="/noticias" className="hover:text-blue-500 transition-colors">Notícias</Link></li>
              <li><Link href="/sobre" className="hover:text-blue-500 transition-colors">Sobre Nós</Link></li>
              <li><Link href="/lista" className="hover:text-blue-500 transition-colors">Lista de Animes</Link></li>
              <li><Link href="/generos" className="hover:text-blue-500 transition-colors">Gêneros</Link></li>
              <li><Link href="/calendario" className="hover:text-blue-500 transition-colors">Calendário</Link></li>
              <li><Link href="/buscar-cena" className="hover:text-blue-500 transition-colors">Buscar por Cena</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-[10px] uppercase tracking-[0.2em] text-slate-400">Legal</h4>
            <ul className="space-y-4 text-slate-400 text-sm font-medium">
              <li><Link href="/privacidade" className="hover:text-blue-500 transition-colors">Privacidade</Link></li>
              <li><Link href="/termos" className="hover:text-blue-500 transition-colors">Termos de Uso</Link></li>
              <li><Link href="/dmca" className="hover:text-blue-500 transition-colors">DMCA</Link></li>
              <li><Link href="/versoes" className="hover:text-blue-500 transition-colors">Versões do Site</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col items-center gap-4 text-center">
          <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
            Portal estritamente informativo e editorial. Não hospedamos nem distribuímos arquivos de vídeo — todos os links para assistir direcionam exclusivamente para plataformas oficiais licenciadas.
          </p>
          <div className="text-slate-400 text-[11px] font-medium flex flex-col items-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-4 bg-white/5 px-5 py-2.5 rounded-full border border-white/5 grayscale hover:grayscale-0 transition-all group">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-400 transition-colors mr-1">Dados via</span>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a href="https://anilist.co" target="_blank" rel="noopener noreferrer" title="AniList">
                  <Image src="https://anilist.co/img/icons/icon.svg" alt="AniList" width={20} height={20} />
                </a>
                <a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer" title="MyAnimeList">
                  <Image src="https://cdn.myanimelist.net/images/favicon.ico" alt="MAL" width={16} height={16} className="brightness-125" />
                </a>
                <a
                  href="https://jikan.moe"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Jikan API"
                  className="inline-flex items-center hover:scale-110 transition-transform"
                >
                  <Image
                    src="https://www.google.com/s2/favicons?domain=jikan.moe&sz=64"
                    alt="Jikan API"
                    width={18}
                    height={18}
                    unoptimized
                    className="rounded-sm"
                  />
                </a>
                <a href="https://kitsu.io" target="_blank" rel="noopener noreferrer" title="Kitsu">
                  <Image src="https://kitsu.io/favicon.ico" alt="Kitsu" width={16} height={16} />
                </a>
                <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" title="TMDB">
                  <Image src="https://upload.wikimedia.org/wikipedia/commons/8/89/Tmdb.new.logo.svg" alt="TMDB" width={60} height={10} className="h-2.5 w-auto" />
                </a>
                <a
                  href="https://github.com/Fribb/anime-lists"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Fribb Anime Lists (GitHub)"
                  className="inline-flex items-center text-slate-300 hover:text-white hover:scale-110 transition-all"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                </a>
              </div>
            </div>
            <span>© 2026 Anime House • Todos os direitos reservados.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
