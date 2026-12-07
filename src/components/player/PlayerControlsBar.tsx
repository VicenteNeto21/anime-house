'use client';

import { useRef, useEffect, useState } from 'react';
import { EmbedSource, AudioOption } from '@/lib/embeds';
import {
  SkipBack,
  SkipForward,
  Magnet,
  Server,
  ChevronDown,
  Check,
  Subtitles,
  Mic,
  Maximize,
  Minimize,
  ChevronsRight,
  ChevronsLeft,
  Moon,
  Sun,
  Keyboard,
  Flag,
  Sparkles,
} from 'lucide-react';

interface PlayerControlsBarProps {
  currentEp: number;
  totalEps: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevEp: () => void;
  onNextEp: () => void;
  // Torrent
  torrentEnabled?: boolean;
  onOpenTorrentModal: () => void;
  hasActiveTorrent: boolean;
  // Best Player
  onSelectBestPlayer?: () => void;
  isCheckingBestPlayer?: boolean;
  // Sources & Server
  sources: EmbedSource[];
  activeSourceId: string;
  onSelectSource: (sourceId: string) => void;
  serverHealth?: Record<string, 'green' | 'yellow' | 'red'>;
  showServerMenu: boolean;
  onToggleServerMenu: () => void;
  onCloseServerMenu: () => void;
  // Audio
  audio: AudioOption;
  onAudioChange: (audio: AudioOption) => void;
  // View Modes
  isTheaterMode: boolean;
  onToggleTheaterMode: () => void;
  isLightsOff: boolean;
  onToggleLightsOff: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenReportModal: () => void;
}

export default function PlayerControlsBar({
  currentEp,
  totalEps,
  hasPrev,
  hasNext,
  onPrevEp,
  onNextEp,
  torrentEnabled = false,
  onOpenTorrentModal,
  hasActiveTorrent,
  onSelectBestPlayer,
  isCheckingBestPlayer = false,
  sources,
  activeSourceId,
  onSelectSource,
  serverHealth = {},
  showServerMenu,
  onToggleServerMenu,
  onCloseServerMenu,
  audio,
  onAudioChange,
  isTheaterMode,
  onToggleTheaterMode,
  isLightsOff,
  onToggleLightsOff,
  sidebarOpen,
  onToggleSidebar,
  onOpenReportModal,
}: PlayerControlsBarProps) {
  const serverMenuRef = useRef<HTMLDivElement>(null);
  const shortcutsRef = useRef<HTMLDivElement>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (serverMenuRef.current && !serverMenuRef.current.contains(e.target as Node)) {
        onCloseServerMenu();
      }
      if (shortcutsRef.current && !shortcutsRef.current.contains(e.target as Node)) {
        setShowShortcuts(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onCloseServerMenu]);

  const currentSource = sources.find((s) => s.id === activeSourceId) || sources[0];

  return (
    <div className="relative z-30 flex flex-wrap items-center gap-2 md:gap-3 bg-slate-900/85 p-2.5 md:p-3 rounded-2xl border border-white/10">
      {/* Episode Navigation */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrevEp}
          disabled={!hasPrev}
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-800/80 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-slate-700/80 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          title="Episódio anterior (Tecla P)"
          aria-label="Episódio anterior"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <div className="px-3.5 py-2 bg-slate-800/80 border border-white/10 rounded-xl flex items-center select-none">
          <span className="text-[11px] font-black text-blue-400 uppercase tracking-widest">
            EP {currentEp.toString().padStart(2, '0')}
          </span>
          <span className="text-[11px] text-slate-500 mx-1.5">/</span>
          <span className="text-[11px] font-bold text-slate-300">
            {totalEps || '??'}
          </span>
        </div>

        <button
          type="button"
          onClick={onNextEp}
          disabled={!hasNext}
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-800/80 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-slate-700/80 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          title="Próximo episódio (Tecla N)"
          aria-label="Próximo episódio"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      <div className="h-6 w-px bg-white/10 hidden md:block" />

      {/* Best Player Auto-Switch Button */}
      {sources.length > 1 && onSelectBestPlayer && (
        <button
          type="button"
          onClick={onSelectBestPlayer}
          disabled={isCheckingBestPlayer}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-300 hover:text-white disabled:opacity-60"
          title="Testar e abrir automaticamente no próximo melhor player disponível"
        >
          <Sparkles className={`w-3.5 h-3.5 text-cyan-400 ${isCheckingBestPlayer ? 'animate-spin' : ''}`} />
          {isCheckingBestPlayer ? 'Buscando...' : 'Melhor Player'}
        </button>
      )}

      {/* Torrent Button (desativado em produção enquanto em manutenção) */}
      {torrentEnabled && (
        <button
          type="button"
          onClick={onOpenTorrentModal}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${hasActiveTorrent
            ? 'bg-indigo-600 border border-indigo-400 text-white'
            : 'bg-indigo-600/15 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 hover:text-white'
            }`}
          title="Buscar torrents via Webtor P2P"
        >
          <Magnet className="w-3.5 h-3.5 text-indigo-400" />
          {hasActiveTorrent ? 'Trocar Torrent' : 'Torrent'}
        </button>
      )}

      {/* Server Selector or Active Server Badge */}
      {sources.length > 1 ? (
        <div className="relative" ref={serverMenuRef}>
          <button
            type="button"
            onClick={onToggleServerMenu}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800/80 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-200 hover:text-white hover:bg-slate-700/80 transition-colors cursor-pointer"
            aria-expanded={showServerMenu}
            aria-haspopup="true"
          >
            <Server className="w-3 h-3 text-blue-400" />
            <span className="truncate max-w-[120px] md:max-w-none">{currentSource?.name || 'Servidor'}</span>
            <ChevronDown
              className={`w-3 h-3 text-slate-400 transition-transform ${showServerMenu ? 'rotate-180' : ''}`}
            />
          </button>

          {showServerMenu && (
            <>
              <div
                className="sm:hidden fixed inset-0 bg-black/60 z-40"
                onClick={onCloseServerMenu}
                aria-hidden="true"
              />
              <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:absolute sm:inset-x-auto sm:bottom-full sm:mb-2 sm:left-0 sm:w-64 bg-slate-900 border border-white/10 rounded-2xl py-2 z-50 max-h-[65vh] sm:max-h-80 overflow-y-auto shadow-2xl">
              <div className="px-3 py-2 border-b border-white/5">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Selecionar Servidor
                </p>
              </div>
              <div className="p-1">
                {sources.map((s) => {
                  const isSelected = s.id === activeSourceId;
                  const health = serverHealth[s.id] || 'green';
                  const healthTitle =
                    health === 'red'
                      ? 'Com falhas recentes (24h)'
                      : health === 'yellow'
                        ? 'Instável / lento'
                        : 'Estável';
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSource(s.id)}
                      title={healthTitle}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${isSelected
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            health === 'red'
                              ? 'bg-red-500'
                              : health === 'yellow'
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                          }`}
                        />
                        <span className="truncate">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {s.audioLabel && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                            {s.audioLabel}
                          </span>
                        )}
                        {isSelected && <Check className="w-3 h-3 text-blue-400" />}
                      </div>
                    </button>
                  );
                })}
              </div>
              </div>
            </>
          )}
        </div>
      ) : sources.length === 1 ? (
        <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-800/80 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-200 select-none">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="truncate max-w-[140px] md:max-w-none">{sources[0].name}</span>
        </div>
      ) : null}

      {/* Audio Selector Tabs */}
      <div className="flex items-center bg-slate-950/70 p-0.5 rounded-xl border border-white/10">
        <button
          type="button"
          onClick={() => onAudioChange('leg')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${audio === 'leg'
            ? 'bg-blue-600 text-white'
            : 'text-slate-400 hover:text-white'
            }`}
        >
          <Subtitles className="w-3 h-3" />
          <span className="hidden sm:inline">Legendado</span>
          <span className="sm:hidden">LEG</span>
        </button>

        <button
          type="button"
          onClick={() => onAudioChange('dub')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${audio === 'dub'
            ? 'bg-blue-600 text-white'
            : 'text-slate-400 hover:text-white'
            }`}
        >
          <Mic className="w-3 h-3" />
          <span className="hidden sm:inline">Dublado</span>
          <span className="sm:hidden">DUB</span>
        </button>
      </div>

      {/* Right side tools */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Keyboard Shortcuts */}
        <div className="relative hidden md:block" ref={shortcutsRef}>
          <button
            type="button"
            onClick={() => setShowShortcuts((prev) => !prev)}
            className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${showShortcuts
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-slate-800/80 border-white/10 text-slate-300 hover:text-white hover:bg-slate-700/80'
              }`}
            title="Atalhos de teclado"
            aria-label="Atalhos de teclado"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {showShortcuts && (
            <div className="absolute bottom-full right-0 mb-2 w-56 bg-slate-900 border border-white/10 rounded-2xl p-3.5 z-50 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Atalhos do Player
              </p>
              {[
                { key: 'N', desc: 'Próximo episódio' },
                { key: 'P', desc: 'Episódio anterior' },
                { key: 'L', desc: 'Luzes apagadas' },
                { key: 'T', desc: 'Modo teatro' },
                { key: 'B', desc: 'Lista de episódios' },
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{s.desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-white/10 text-[10px] font-bold text-white">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reportar Problema */}
        <button
          type="button"
          onClick={onOpenReportModal}
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-800/80 border border-white/10 rounded-xl text-slate-300 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-colors cursor-pointer"
          title="Reportar problema neste episódio"
          aria-label="Reportar problema neste episódio"
        >
          <Flag className="w-4 h-4" />
        </button>

        {/* Lights Off (Conforto Visual) */}
        <button
          type="button"
          onClick={onToggleLightsOff}
          className={`w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${isLightsOff
            ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
            : 'bg-slate-800/80 border-white/10 text-slate-300 hover:text-white hover:bg-slate-700/80'
            }`}
          title={isLightsOff ? 'Acender luzes (L)' : 'Apagar luzes para conforto visual (L)'}
          aria-label={isLightsOff ? 'Acender luzes' : 'Apagar luzes'}
        >
          {isLightsOff ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Theater Mode Button */}
        <button
          type="button"
          onClick={onToggleTheaterMode}
          className={`hidden sm:flex w-9 h-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${isTheaterMode
            ? 'bg-blue-600 text-white border-blue-500'
            : 'bg-slate-800/80 border-white/10 text-slate-300 hover:text-white hover:bg-slate-700/80'
            }`}
          title={isTheaterMode ? 'Sair do Modo Teatro (T)' : 'Modo Teatro (T)'}
          aria-label={isTheaterMode ? 'Sair do Modo Teatro' : 'Modo Teatro'}
        >
          {isTheaterMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        {/* Sidebar Toggle for Desktop */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden lg:flex w-9 h-9 items-center justify-center bg-slate-800/80 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-slate-700/80 transition-colors cursor-pointer"
          title={sidebarOpen ? 'Recolher episódios (B)' : 'Expandir episódios (B)'}
          aria-label={sidebarOpen ? 'Recolher barra de episódios' : 'Expandir barra de episódios'}
        >
          {sidebarOpen ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
