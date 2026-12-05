'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Music, Disc3, ExternalLink, Copy, Check, ChevronDown } from 'lucide-react';
import SegmentedControl, { type SegmentedOption } from '@/components/ui/SegmentedControl';
import type { AnimeThemesData } from '@/lib/jikan';

interface AnimeThemesProps {
  themes: AnimeThemesData | null;
  animeTitle: string;
}

interface ParsedTheme {
  number?: string;
  title: string;
  artist?: string;
  episodes?: string;
  searchQuery: string;
  copyText: string;
}

function parseTheme(rawTheme: string, animeTitle: string): ParsedTheme {
  let remaining = rawTheme.trim();

  let number: string | undefined;
  const numMatch = remaining.match(/^(\d+):\s*/);
  if (numMatch) {
    number = `#${numMatch[1]}`;
    remaining = remaining.slice(numMatch[0].length);
  }

  let episodes: string | undefined;
  const epMatch = remaining.match(/\((eps?[^)]+)\)\s*$/i);
  if (epMatch) {
    episodes = epMatch[1].replace(/^eps?\s*/i, 'Eps ').trim();
    remaining = remaining.slice(0, epMatch.index).trim();
  }

  let title = remaining;
  let artist: string | undefined;
  const quotedMatch = remaining.match(/^"([^"]+)"\s+by\s+(.+)$/i);
  if (quotedMatch) {
    title = quotedMatch[1].trim();
    artist = quotedMatch[2].trim();
  } else {
    const byMatch = remaining.match(/^(.+?)\s+by\s+(.+)$/i);
    if (byMatch) {
      title = byMatch[1].replace(/^["']|["']$/g, '').trim();
      artist = byMatch[2].trim();
    }
  }

  const copyText = artist ? `${title} - ${artist}` : title;
  const searchQuery = encodeURIComponent(`${title} ${artist || animeTitle}`.trim());

  return { number, title, artist, episodes, searchQuery, copyText };
}

function ThemeListCard({
  heading,
  items,
  accent,
  animeTitle,
  icon: Icon,
}: {
  heading: string;
  items: string[];
  accent: 'blue' | 'emerald';
  animeTitle: string;
  icon: typeof Music;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const visibleItems = expanded ? items : items.slice(0, 5);
  const hasMore = items.length > 5;

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      toast.success('Música copiada para a área de transferência!');
      setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 2000);
    } catch {
      toast.error('Não foi possível copiar o nome da música.');
    }
  };

  const accentClasses =
    accent === 'blue'
      ? {
          title: 'text-blue-400',
          hoverBorder: 'hover:border-blue-500/30',
          ytBtn: 'bg-blue-600/10 hover:bg-blue-600/20 text-blue-400',
        }
      : {
          title: 'text-emerald-400',
          hoverBorder: 'hover:border-emerald-500/30',
          ytBtn: 'bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400',
        };

  return (
    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${accentClasses.title}`}>
          <Icon className="w-4 h-4" />
          {heading}
        </h3>
        <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded-md">
          {items.length}
        </span>
      </div>

      <ul className="space-y-3 list-none pl-0 flex-grow">
        {visibleItems.map((raw, index) => {
          const parsed = parseTheme(raw, animeTitle);
          const isCopied = copiedIdx === index;

          return (
            <li
              key={index}
              className={`flex flex-col gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 ${accentClasses.hoverBorder} transition-colors`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {parsed.number && (
                      <span className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-black text-white">
                        {parsed.number}
                      </span>
                    )}
                    {parsed.episodes && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-bold text-slate-400">
                        {parsed.episodes}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words">
                    {parsed.title}
                  </p>
                  {parsed.artist && (
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {parsed.artist}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(parsed.copyText, index)}
                  className="shrink-0 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Copiar nome da música"
                  aria-label="Copiar nome da música"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`https://music.youtube.com/search?q=${parsed.searchQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${accentClasses.ytBtn}`}
                >
                  YouTube Music
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href={`https://open.spotify.com/search/${parsed.searchQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1DB954]/10 hover:bg-[#1DB954]/20 text-[#1DB954] text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  Spotify
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href={`https://animethemes.moe/search?q=${encodeURIComponent(parsed.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  AnimeThemes (HD)
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-4 w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {expanded ? 'Mostrar menos' : `Ver todas (${items.length})`}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}

export default function AnimeThemes({ themes, animeTitle }: AnimeThemesProps) {
  const [filter, setFilter] = useState<'all' | 'op' | 'ed'>('all');

  if (!themes || (themes.openings.length === 0 && themes.endings.length === 0)) {
    const fallbackQuery = encodeURIComponent(`${animeTitle} opening ending`);
    return (
      <section id="anime-themes">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
            Trilhas Sonoras (OP / ED)
          </h2>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white">
              Aberturas e Encerramentos de {animeTitle}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Acesse os temas musicais e vídeos creditless em 1 clique nas plataformas oficiais.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`https://music.youtube.com/search?q=${fallbackQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              YouTube Music
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://open.spotify.com/search/${fallbackQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1DB954]/15 hover:bg-[#1DB954]/25 text-[#1DB954] text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              Spotify
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://animethemes.moe/search?q=${encodeURIComponent(animeTitle)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              AnimeThemes (HD)
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  const showOpenings = themes.openings.length > 0 && (filter === 'all' || filter === 'op');
  const showEndings = themes.endings.length > 0 && (filter === 'all' || filter === 'ed');

  const filterOptions: SegmentedOption<'all' | 'op' | 'ed'>[] = [
    { value: 'all', label: 'Todas' },
    ...(themes.openings.length > 0
      ? [{ value: 'op' as const, label: `Aberturas (${themes.openings.length})` }]
      : []),
    ...(themes.endings.length > 0
      ? [
          {
            value: 'ed' as const,
            label: `Encerramentos (${themes.endings.length})`,
            activeClassName: 'bg-emerald-600 text-white',
          },
        ]
      : []),
  ];

  return (
    <section id="themes">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Trilha Sonora (OP &amp; ED)
        </h2>

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={filterOptions}
          className="self-start sm:self-auto"
        />
      </div>

      <div className={`grid grid-cols-1 ${showOpenings && showEndings ? 'md:grid-cols-2' : ''} gap-6`}>
        {showOpenings && (
          <ThemeListCard
            heading="Aberturas (Openings)"
            items={themes.openings}
            accent="blue"
            animeTitle={animeTitle}
            icon={Music}
          />
        )}

        {showEndings && (
          <ThemeListCard
            heading="Encerramentos (Endings)"
            items={themes.endings}
            accent="emerald"
            animeTitle={animeTitle}
            icon={Disc3}
          />
        )}
      </div>
    </section>
  );
}
