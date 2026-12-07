'use client';

import { useState } from 'react';
import { Sparkles, Gift, Film, Users, Heart, Tv, Loader2, Send } from 'lucide-react';
import AnimeCard from '@/components/anime/AnimeCard';
import type { NatalAiPick, NatalCategory } from '@/lib/server/natal-ai';

interface NatalExperienceClientProps {
  initialPicks: NatalAiPick[];
  poweredByAi: boolean;
}

const TABS: Array<{ id: 'all' | NatalCategory; label: string; icon: typeof Gift }> = [
  { id: 'all', label: 'Todos', icon: Gift },
  { id: 'filmes', label: 'Filmes', icon: Film },
  { id: 'familia', label: 'Com a Família', icon: Users },
  { id: 'romance', label: 'Romance', icon: Heart },
  { id: 'maratona', label: 'Maratona & Cozy', icon: Tv },
];

const QUICK_PROMPTS = [
  'Filme emocionante para assistir com a família na sala',
  'Romance leve de inverno para maratonar no feriado',
  'Anime divertido e aconchegante para o Ano Novo',
  'Clássico natalino curto para ver hoje à noite',
];

export default function NatalExperienceClient({
  initialPicks,
  poweredByAi,
}: NatalExperienceClientProps) {
  const [activeTab, setActiveTab] = useState<'all' | NatalCategory>('all');
  const [moodInput, setMoodInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [customPicks, setCustomPicks] = useState<NatalAiPick[] | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const askAi = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || aiLoading) return;
    setMoodInput(clean);
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/natal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: clean }),
      });
      const data = (await res.json()) as { picks?: NatalAiPick[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao consultar a IA.');
      }
      setCustomPicks(data.picks || []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao consultar recomendações.');
    } finally {
      setAiLoading(false);
    }
  };

  const filtered =
    activeTab === 'all'
      ? initialPicks
      : initialPicks.filter((p) => p.category === activeTab);

  return (
    <div className="space-y-12">
      {/* Consultor IA Gratuito (Pollinations.ai) */}
      <section className="rounded-3xl border border-white/10 bg-slate-900/55 p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-400">
              <Sparkles className="w-3.5 h-3.5" />
              Curador IA Gratuito • Pollinations.ai
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white mt-1">
              Peça uma recomendação personalizada para o seu fim de ano
            </h2>
          </div>
          {customPicks && (
            <button
              type="button"
              onClick={() => {
                setCustomPicks(null);
                setMoodInput('');
              }}
              className="text-xs font-bold text-slate-400 hover:text-white self-start sm:self-center cursor-pointer"
            >
              Limpar sugestão
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAi(moodInput);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={moodInput}
            onChange={(e) => setMoodInput(e.target.value)}
            placeholder="Ex: Quero um filme leve para ver com minha família no Natal..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-white/10 focus:border-blue-500 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            aria-label="Descreva o anime ou filme que deseja assistir"
          />
          <button
            type="submit"
            disabled={aiLoading || moodInput.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {aiLoading ? 'Selecionando...' : 'Recomendar com IA'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => askAi(q)}
              disabled={aiLoading}
              className="px-3 py-1.5 rounded-full bg-slate-950/70 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {aiError && <p className="text-xs text-rose-400">{aiError}</p>}

        {customPicks && customPicks.length > 0 && (
          <div className="pt-4 border-t border-white/10 space-y-4">
            <p className="text-xs font-black uppercase tracking-widest text-emerald-400">
              Sugestões da IA para você
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {customPicks.map((pick) => (
                <div key={`ai-${pick.anime.id}`} className="space-y-2">
                  <AnimeCard anime={pick.anime} />
                  <p className="text-[11px] text-slate-300 leading-snug px-1">{pick.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Seleção Curada */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-1 h-5 bg-blue-500 rounded-full" />
            <h2 className="text-xl font-black uppercase tracking-tight text-white">
              Seleção Especial ({filtered.length})
            </h2>
            {poweredByAi && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-[10px] font-black uppercase text-blue-300">
                Gerado por IA
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/70 p-1 rounded-2xl border border-white/10 self-start md:self-auto">
            {TABS.map((tab) => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((pick) => (
            <div key={pick.anime.id} className="space-y-2">
              <AnimeCard anime={pick.anime} />
              <p className="text-[11px] text-slate-300/90 leading-snug line-clamp-2 px-0.5">
                {pick.reason}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
