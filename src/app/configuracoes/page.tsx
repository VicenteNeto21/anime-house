'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { toast } from 'sonner';
import {
  User,
  Play,
  Sliders,
  Database,
  Keyboard,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  LogOut,
  LogIn,
  CheckCircle2,
  ShieldCheck,
  ChevronDown,
  Check,
} from 'lucide-react';
import { WatchHistory } from '@/lib/history';
import { CHRISTMAS_STORAGE_KEY, isChristmasSeason } from '@/lib/christmas';
import {
  usePlayerStore,
  type PlayerPreferences,
  type ServerPreference,
} from '@/stores/usePlayerStore';
import type { AudioOption } from '@/lib/embeds';

interface DropdownOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

function CustomDropdown<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: DropdownOption<T>[];
  onChange: (val: T) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={containerRef} className={`relative w-full sm:w-auto sm:min-w-[220px] ${open ? 'z-50' : 'z-0'}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-3 bg-slate-950 border px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white transition-colors ${
          open ? 'border-blue-500' : 'border-white/10 hover:border-blue-500/50'
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-blue-400' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute right-0 mt-2 w-full sm:min-w-[230px] z-50 bg-[#0b1120] border border-white/15 rounded-2xl shadow-2xl p-1.5 space-y-0.5"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-300 font-semibold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div>
                    <div>{opt.label}</div>
                    {opt.description && (
                      <div className="text-[10px] text-slate-500 font-normal">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CollapsibleSection({
  title,
  icon,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="relative focus-within:z-30 bg-slate-900/40 border border-white/5 rounded-3xl overflow-visible">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-6 py-4 bg-white/[0.02] hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors text-left ${
          isOpen ? 'border-b border-white/5 rounded-t-3xl' : 'rounded-3xl'
        }`}
      >
        <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2.5">
          {icon}
          {title}
        </h2>
        <div className="flex items-center gap-3">
          {badge}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-blue-400' : ''
            }`}
          />
        </div>
      </button>
      {isOpen && <div>{children}</div>}
    </section>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`w-12 h-6 rounded-full relative transition-colors duration-200 shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
        checked ? 'bg-blue-600' : 'bg-slate-800 border border-white/10'
      }`}
    >
      <span
        className={`block w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
          checked ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const autoPlay = usePlayerStore((s) => s.autoPlay);
  const autoSkip = usePlayerStore((s) => s.autoSkip);
  const preferredAudio = usePlayerStore((s) => s.preferredAudio);
  const preferredServer = usePlayerStore((s) => s.preferredServer);
  const quality = usePlayerStore((s) => s.quality);
  const reducedMotion = usePlayerStore((s) => s.reducedMotion);
  const showSeasonBanner = usePlayerStore((s) => s.showSeasonBanner);
  const setStoreSetting = usePlayerStore((s) => s.setSetting);
  const resetStoreDefaults = usePlayerStore((s) => s.resetDefaults);
  const settings: PlayerPreferences = {
    autoPlay,
    autoSkip,
    preferredAudio,
    preferredServer,
    quality,
    reducedMotion,
    showSeasonBanner,
  };
  const [historyCount, setHistoryCount] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [christmasEnabled, setChristmasEnabled] = useState(true);
  const [christmasSeason, setChristmasSeason] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setHistoryCount(WatchHistory.getAll().length);

      const isSeason = isChristmasSeason();
      setChristmasSeason(isSeason);
      if (isSeason) {
        setChristmasEnabled(localStorage.getItem(CHRISTMAS_STORAGE_KEY) !== 'false');
      }
    });
  }, []);

  const toggleChristmasEdition = () => {
    const next = !christmasEnabled;
    setChristmasEnabled(next);
    localStorage.setItem(CHRISTMAS_STORAGE_KEY, String(next));
    window.dispatchEvent(new CustomEvent('ah-christmas-update'));
    toast.success(next ? 'Edição de Natal ativada' : 'Edição de Natal desativada');
  };

  const updateSetting = <K extends keyof PlayerPreferences>(
    key: K,
    value: PlayerPreferences[K]
  ) => {
    setStoreSetting(key, value);
    if (key === 'reducedMotion') {
      localStorage.setItem('ah_reduced_motion', String(value));
      window.dispatchEvent(new CustomEvent('ah-christmas-update'));
    }
    toast.success('Preferência salva');
  };

  const handleExportHistory = () => {
    const history = WatchHistory.getAll();
    let favorites: unknown[] = [];
    let playerStore: unknown = null;
    try {
      const favRaw = localStorage.getItem('ah_local_favorites');
      if (favRaw) favorites = JSON.parse(favRaw);
      const storeRaw = localStorage.getItem('ah_player_store');
      if (storeRaw) playerStore = JSON.parse(storeRaw);
    } catch {
      // Ignore parse errors
    }

    if (history.length === 0 && favorites.length === 0 && !playerStore) {
      toast.info('Nenhum progresso local salvo para exportar');
      return;
    }

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      history,
      favorites,
      playerStore,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anime-house-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Backup exportado (${history.length} histórico, ${favorites.length} favoritos)`);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as
        | unknown[]
        | {
            history?: unknown[];
            favorites?: unknown[];
            playerStore?: unknown;
          };

      let restoredHistoryCount = 0;

      if (Array.isArray(parsed)) {
        localStorage.setItem('ah_watch_history', JSON.stringify(parsed));
        restoredHistoryCount = parsed.length;
      } else if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.history)) {
          localStorage.setItem('ah_watch_history', JSON.stringify(parsed.history));
          restoredHistoryCount = parsed.history.length;
        }
        if (Array.isArray(parsed.favorites)) {
          localStorage.setItem('ah_local_favorites', JSON.stringify(parsed.favorites));
        }
        if (parsed.playerStore && typeof parsed.playerStore === 'object') {
          localStorage.setItem('ah_player_store', JSON.stringify(parsed.playerStore));
        }
      } else {
        toast.error('Arquivo de backup inválido.');
        return;
      }

      setHistoryCount(WatchHistory.getAll().length);
      window.dispatchEvent(new CustomEvent('ah-history-update'));
      window.dispatchEvent(new Event('storage'));
      toast.success(`Backup restaurado (${restoredHistoryCount} itens no histórico)!`);
    } catch {
      toast.error('Não foi possível ler o arquivo JSON de backup.');
    }
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    WatchHistory.clear();
    window.dispatchEvent(new CustomEvent('ah-history-update'));
    setHistoryCount(0);
    setConfirmClear(false);
    toast.success('Histórico de exibição limpo');
  };

  const handleResetDefaults = () => {
    resetStoreDefaults();
    localStorage.removeItem('ah_reduced_motion');
    window.dispatchEvent(new CustomEvent('ah-christmas-update'));
    toast.success('Preferências restauradas para o padrão');
  };

  const isAuthenticated = status === 'authenticated' && Boolean(session?.user);

  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-16">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-400 mb-2">
              <Sliders className="w-3.5 h-3.5" />
              Personalização
            </span>
            <h1 className="text-3xl font-black text-white tracking-tight">Configurações</h1>
            <p className="text-slate-400 text-sm mt-1">
              Ajuste o player, sua conta conectada e seus dados salvos localmente.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar padrão
          </button>
        </div>

        <div className="space-y-6">
          {/* Conta */}
          <CollapsibleSection
            title="Conta e Sincronização"
            icon={<User className="w-4 h-4 text-blue-400" />}
            badge={
              isAuthenticated ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  Conectado
                </span>
              ) : undefined
            }
          >
            <div className="p-6">
              {status === 'loading' ? (
                <div className="h-14 rounded-2xl bg-slate-800/50 animate-pulse" />
              ) : isAuthenticated ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {session?.user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'Avatar'}
                        className="w-11 h-11 rounded-full object-cover border border-white/10"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                        {(session?.user?.name || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-white">
                        {session?.user?.name || 'Usuário Conectado'}
                      </p>
                      <p className="text-xs text-slate-400">
                        Sincronização ativa com sua lista de animes.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      href="/perfil"
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-colors"
                    >
                      Ver Perfil
                    </Link>
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-semibold text-red-400 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sair
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-white">Modo Visitante</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Suas preferências e histórico ficam salvos neste navegador. Conecte sua conta para sincronizar listas.
                    </p>
                  </div>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors shrink-0"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Conectar Conta
                  </Link>
                </div>
              )}
            </div>
          </CollapsibleSection>

          {/* Player */}
          <CollapsibleSection
            title="Preferências do Player"
            icon={<Play className="w-4 h-4 text-blue-400" />}
          >
            <div className="divide-y divide-white/5">
              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Auto-Play do próximo episódio</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Avança automaticamente ao terminar o episódio atual.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.autoPlay}
                  onChange={() => updateSetting('autoPlay', !settings.autoPlay)}
                  label="Alternar Auto-Play"
                />
              </div>

              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Pular Abertura e Encerramento (AniSkip)</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Pula automaticamente trechos marcados de OP/ED quando disponíveis.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.autoSkip}
                  onChange={() => updateSetting('autoSkip', !settings.autoSkip)}
                  label="Alternar Pulo Automático AniSkip"
                />
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">Áudio Preferido</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Prioridade ao carregar fontes no player.
                  </p>
                </div>
                <CustomDropdown<AudioOption>
                  label="Áudio Preferido"
                  value={settings.preferredAudio}
                  onChange={(val) => updateSetting('preferredAudio', val)}
                  options={[
                    { value: 'leg', label: 'Legendado (PT-BR)', description: 'Áudio original + legenda' },
                    { value: 'dub', label: 'Dublado (PT-BR)', description: 'Quando disponível' },
                    { value: 'default', label: 'Automático', description: 'Usa o padrão do servidor' },
                  ]}
                />
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">Servidor Preferido</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Fonte padrão priorizada ao abrir um episódio.
                  </p>
                </div>
                <CustomDropdown<ServerPreference>
                  label="Servidor Preferido"
                  value={settings.preferredServer}
                  onChange={(val) => updateSetting('preferredServer', val)}
                  options={[
                    { value: 'auto', label: 'Automático', description: 'Melhor fonte disponível' },
                    { value: 'embedplay', label: 'EmbedPlay', description: 'TMDB / IMDb direto' },
                    { value: 'cno', label: 'Cno.to', description: 'AniList direto (LEG/DUB)' },
                    { value: 'zoko', label: 'ZokoAnime', description: 'MAL direto (SUB/DUB)' },
                    { value: 'vidlink', label: 'VidLink', description: 'Internacional HD' },
                    { value: '1337embed', label: '1337embed', description: 'AniList / TMDB' },
                    { value: 'megaplay', label: 'MegaPlay', description: 'AniList direto' },
                    { value: 'vidfast', label: 'VidFast', description: 'TMDB Multi-CC (PT)' },
                    { value: 'vidsrc', label: 'VidSrc.to', description: 'TMDB Multi-CC (PT)' },
                    { value: 'embedsu', label: 'Embed.su', description: 'TMDB Multi-CC' },
                    { value: 'smashystream', label: 'SmashyStream', description: 'TMDB Multi-CC' },
                    { value: '2embed', label: '2Embed', description: 'TMDB Multi-CC' },
                    { value: 'streambetter', label: 'StreamBetter', description: 'Multi-fontes VIP' },
                    { value: 'webtor', label: 'Webtor (P2P)', description: 'Streaming via torrent' },
                  ]}
                />
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">Qualidade Padrão</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Resolução alvo para players com seletor automático.
                  </p>
                </div>
                <CustomDropdown
                  label="Qualidade Padrão"
                  value={settings.quality}
                  onChange={(val) => updateSetting('quality', val)}
                  options={[
                    { value: '4K / Ultra HD', label: '4K / Ultra HD', description: '2160p quando disponível' },
                    { value: 'Full HD (1080p)', label: 'Full HD (1080p)', description: 'Equilíbrio ideal' },
                    { value: 'HD (720p)', label: 'HD (720p)', description: 'Carregamento mais rápido' },
                  ]}
                />
              </div>

              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Reduzir Animações</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Suaviza transições para economizar bateria em celulares.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.reducedMotion}
                  onChange={() => updateSetting('reducedMotion', !settings.reducedMotion)}
                  label="Alternar Reduzir Animações"
                />
              </div>

              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Banner de Temporada Atual (Home v2)</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Exibe o card com contagem regressiva e progresso da temporada atual na Home v2.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.showSeasonBanner}
                  onChange={() => updateSetting('showSeasonBanner', !settings.showSeasonBanner)}
                  label="Alternar Banner de Temporada Atual"
                />
              </div>

              {christmasSeason && (
                <div className="p-6 flex items-center justify-between gap-4 bg-emerald-500/[0.03]">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Edição Especial de Natal (até 25/12)
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Exibe neve sutil e o card natalino exclusivo deste mês.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={christmasEnabled}
                    onChange={toggleChristmasEdition}
                    label="Alternar Edição Especial de Natal"
                  />
                </div>
              )}
            </div>
          </CollapsibleSection>

          {/* Atalhos */}
          <CollapsibleSection
            title="Atalhos de Teclado"
            icon={<Keyboard className="w-4 h-4 text-blue-400" />}
            defaultOpen={false}
          >
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { key: 'Ctrl + K', desc: 'Abrir busca global' },
                { key: 'N', desc: 'Próximo episódio' },
                { key: 'P', desc: 'Episódio anterior' },
                { key: 'T', desc: 'Modo Teatro' },
                { key: 'L', desc: 'Apagar luzes' },
                { key: 'B', desc: 'Lista de episódios' },
              ].map((shortcut) => (
                <div
                  key={shortcut.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-white/5"
                >
                  <span className="text-xs text-slate-300">{shortcut.desc}</span>
                  <kbd className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono font-bold text-blue-300 shrink-0">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          {/* Dados Locais */}
          <CollapsibleSection
            title="Dados Locais e Privacidade"
            icon={<Database className="w-4 h-4 text-blue-400" />}
            defaultOpen={false}
          >
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Histórico de Exibição ({historyCount} {historyCount === 1 ? 'anime' : 'animes'})
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Exporte ou restaure seu histórico, favoritos e servidores preferidos em JSON.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportBackup}
                  className="hidden"
                  aria-label="Selecionar arquivo JSON de backup"
                />
                <button
                  type="button"
                  onClick={handleExportHistory}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar Backup
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/30 text-xs font-semibold text-blue-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Importar JSON
                </button>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  onBlur={() => setConfirmClear(false)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    confirmClear
                      ? 'bg-red-600 hover:bg-red-500 border-red-500 text-white'
                      : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmClear ? 'Confirmar limpeza' : 'Limpar Histórico'}
                </button>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </div>
    </main>
  );
}
