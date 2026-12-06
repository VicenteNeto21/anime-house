'use client';

import { useEffect, useState } from 'react';
import type { ReactionKey } from '@/app/api/reactions/route';

interface EpisodeReactionsProps {
  animeId: string | number;
  episode: number;
}

const REACTIONS: Array<{ key: ReactionKey; emoji: string; label: string }> = [
  { key: 'epic', emoji: '🔥', label: 'Épico' },
  { key: 'emotional', emoji: '😭', label: 'Emocionante' },
  { key: 'twist', emoji: '🤯', label: 'Plot Twist' },
  { key: 'funny', emoji: '😂', label: 'Engraçado' },
];

const EMPTY_COUNTS: Record<ReactionKey, number> = {
  epic: 0,
  emotional: 0,
  twist: 0,
  funny: 0,
};

export default function EpisodeReactions({ animeId, episode }: EpisodeReactionsProps) {
  const storageKey = `ah_ep_reaction_${animeId}_${episode}`;
  const [counts, setCounts] = useState<Record<ReactionKey, number>>(EMPTY_COUNTS);
  const [selected, setSelected] = useState<ReactionKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    try {
      const saved = localStorage.getItem(storageKey) as ReactionKey | null;
      if (saved && REACTIONS.some((r) => r.key === saved)) {
        setSelected(saved);
      } else {
        setSelected(null);
      }
    } catch {
      setSelected(null);
    }

    fetch(`/api/reactions?animeId=${animeId}&episode=${episode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { counts?: Record<ReactionKey, number> } | null) => {
        if (!cancelled && data?.counts) {
          setCounts(data.counts);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [animeId, episode, storageKey]);

  const handleReact = async (reaction: ReactionKey) => {
    if (submitting) return;
    const prevSelected = selected;
    const prevCounts = counts;
    const isToggleOff = prevSelected === reaction;
    const nextSelected = isToggleOff ? null : reaction;

    // Atualização otimista
    const nextCounts = { ...counts };
    if (isToggleOff) {
      nextCounts[reaction] = Math.max(0, nextCounts[reaction] - 1);
    } else {
      if (prevSelected) {
        nextCounts[prevSelected] = Math.max(0, nextCounts[prevSelected] - 1);
      }
      nextCounts[reaction] += 1;
    }

    setSelected(nextSelected);
    setCounts(nextCounts);
    setSubmitting(true);

    try {
      if (nextSelected) {
        localStorage.setItem(storageKey, nextSelected);
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animeId: Number(animeId),
          episode,
          reaction,
          previousReaction: prevSelected,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { counts?: Record<ReactionKey, number> };
        if (data.counts) setCounts(data.counts);
      } else {
        setSelected(prevSelected);
        setCounts(prevCounts);
      }
    } catch {
      setSelected(prevSelected);
      setCounts(prevCounts);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/40 border border-white/5 px-4 py-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
        O que achou deste episódio?
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {REACTIONS.map((item) => {
          const isActive = selected === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleReact(item.key)}
              disabled={submitting}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-blue-600/25 border-blue-500/50 text-white'
                  : 'bg-slate-900/70 border-white/10 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
              <span className="text-[11px] font-black text-slate-400 ml-0.5">
                {counts[item.key] || 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
