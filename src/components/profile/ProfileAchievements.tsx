'use client';

import { useState } from 'react';
import {
  Trophy,
  Lock,
  Heart,
  Flame,
  Sparkles,
  Compass,
  Theater,
  Brain,
  Smile,
  Star,
  Zap,
  Crown,
  Tv,
  Film,
  Clock,
  Rocket,
  Coffee,
  Award,
  Building2,
  Target,
  type LucideIcon,
} from 'lucide-react';
import SegmentedControl from '@/components/ui/SegmentedControl';

interface AchievementStatsInput {
  count?: number;
  episodesWatched?: number;
  minutesWatched?: number;
  meanScore?: number;
  genres?: { genre: string; count: number }[];
  studios?: { studio?: { name?: string }; count: number }[];
  scores?: { score: number; count: number }[];
}

interface ProfileAchievementsProps {
  stats?: AchievementStatsInput;
}

interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

function getRankTitle(unlockedCount: number): { label: string; color: string } {
  if (unlockedCount >= 16) return { label: 'Rank S • Lenda Viva', color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' };
  if (unlockedCount >= 11) return { label: 'Rank A • Veterano', color: 'text-blue-400 bg-blue-500/15 border-blue-500/30' };
  if (unlockedCount >= 6) return { label: 'Rank B • Explorador', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' };
  return { label: 'Rank C • Iniciante', color: 'text-slate-300 bg-white/5 border-white/10' };
}

export default function ProfileAchievements({ stats }: ProfileAchievementsProps) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const animeCount = stats?.count || 0;
  const episodes = stats?.episodesWatched || 0;
  const daysWatched = Math.floor((stats?.minutesWatched || 0) / 1440);
  const meanScore = stats?.meanScore || 0;
  const genres = stats?.genres || [];
  const topStudioCount = stats?.studios?.[0]?.count || 0;
  const topTenScores =
    stats?.scores?.filter((s) => s.score >= 10 && s.score <= 100 && (s.score === 10 || s.score === 100))
      .reduce((acc, s) => acc + s.count, 0) || 0;

  const getGenreCount = (name: string) =>
    genres.find((g) => g.genre.toLowerCase() === name.toLowerCase())?.count || 0;

  const items: AchievementItem[] = [
    // Marcos de Animes
    { id: 'anime-10', title: 'Primeiros Passos', description: 'Assista 10 animes na sua lista', icon: Tv, color: 'text-sky-400', unlocked: animeCount >= 10, progress: animeCount, target: 10 },
    { id: 'anime-50', title: 'Colecionador', description: 'Alcance 50 animes assistidos', icon: Tv, color: 'text-blue-400', unlocked: animeCount >= 50, progress: animeCount, target: 50 },
    { id: 'anime-100', title: 'Centurião Otaku', description: 'Alcance 100 animes na lista', icon: Award, color: 'text-indigo-400', unlocked: animeCount >= 100, progress: animeCount, target: 100 },
    { id: 'anime-250', title: 'Lenda das Temporadas', description: 'Alcance 250 animes na lista', icon: Crown, color: 'text-amber-400', unlocked: animeCount >= 250, progress: animeCount, target: 250 },

    // Episódios & Tempo
    { id: 'ep-100', title: 'Maratonista Júnior', description: 'Assista 100 episódios', icon: Film, color: 'text-emerald-400', unlocked: episodes >= 100, progress: episodes, target: 100 },
    { id: 'ep-1000', title: 'Maratonista Real', description: 'Assista 1.000 episódios', icon: Zap, color: 'text-yellow-400', unlocked: episodes >= 1000, progress: episodes, target: 1000 },
    { id: 'ep-3000', title: 'Sem Dormir', description: 'Assista 3.000 episódios', icon: Flame, color: 'text-rose-400', unlocked: episodes >= 3000, progress: episodes, target: 3000 },
    { id: 'days-7', title: 'Uma Semana Inteira', description: 'Acumule 7 dias assistidos', icon: Clock, color: 'text-cyan-400', unlocked: daysWatched >= 7, progress: daysWatched, target: 7 },
    { id: 'days-30', title: 'Mês de Imersão', description: 'Acumule 30 dias assistidos', icon: Clock, color: 'text-purple-400', unlocked: daysWatched >= 30, progress: daysWatched, target: 30 },

    // Gêneros (10+ obras)
    { id: 'gen-action', title: 'Guerreiro Shounen', description: '15+ animes de Ação', icon: Flame, color: 'text-orange-400', unlocked: getGenreCount('Action') >= 15, progress: getGenreCount('Action'), target: 15 },
    { id: 'gen-romance', title: 'Eterno Romântico', description: '15+ animes de Romance', icon: Heart, color: 'text-rose-400', unlocked: getGenreCount('Romance') >= 15, progress: getGenreCount('Romance'), target: 15 },
    { id: 'gen-comedy', title: 'Rei da Comédia', description: '15+ animes de Comédia', icon: Smile, color: 'text-yellow-400', unlocked: getGenreCount('Comedy') >= 15, progress: getGenreCount('Comedy'), target: 15 },
    { id: 'gen-fantasy', title: 'Mestre da Magia', description: '15+ animes de Fantasia', icon: Sparkles, color: 'text-indigo-400', unlocked: getGenreCount('Fantasy') >= 15, progress: getGenreCount('Fantasy'), target: 15 },
    { id: 'gen-drama', title: 'Coração Forte', description: '15+ animes de Drama', icon: Theater, color: 'text-purple-400', unlocked: getGenreCount('Drama') >= 15, progress: getGenreCount('Drama'), target: 15 },
    { id: 'gen-adventure', title: 'Explorador de Mundos', description: '15+ animes de Aventura', icon: Compass, color: 'text-amber-400', unlocked: getGenreCount('Adventure') >= 15, progress: getGenreCount('Adventure'), target: 15 },
    { id: 'gen-slice', title: 'Paz & Cotidiano', description: '10+ animes Slice of Life', icon: Coffee, color: 'text-teal-400', unlocked: getGenreCount('Slice of Life') >= 10, progress: getGenreCount('Slice of Life'), target: 10 },
    { id: 'gen-scifi', title: 'Viajante Espacial', description: '10+ animes de Sci-Fi', icon: Rocket, color: 'text-blue-400', unlocked: getGenreCount('Sci-Fi') >= 10, progress: getGenreCount('Sci-Fi'), target: 10 },
    { id: 'gen-mind', title: 'Mente Brilhante', description: '10+ Mistério / Psicológico', icon: Brain, color: 'text-cyan-400', unlocked: getGenreCount('Mystery') + getGenreCount('Psychological') >= 10, progress: getGenreCount('Mystery') + getGenreCount('Psychological'), target: 10 },

    // Estúdios & Notas
    { id: 'studio-fan', title: 'Fã de Estúdio', description: '10+ obras do mesmo estúdio', icon: Building2, color: 'text-emerald-400', unlocked: topStudioCount >= 10, progress: topStudioCount, target: 10 },
    { id: 'critic-85', title: 'Crítico Exigente', description: 'Nota média geral de 80%+', icon: Star, color: 'text-amber-400', unlocked: meanScore >= 80, progress: Math.round(meanScore), target: 80 },
    { id: 'ten-master', title: 'Obras-Primas', description: 'Dê nota máxima em 5+ animes', icon: Target, color: 'text-pink-400', unlocked: topTenScores >= 5, progress: topTenScores, target: 5 },
  ];

  const unlockedCount = items.filter((a) => a.unlocked).length;
  const overallPct = Math.round((unlockedCount / items.length) * 100);
  const rank = getRankTitle(unlockedCount);

  const filteredItems = items.filter((item) => {
    if (filter === 'unlocked') return item.unlocked;
    if (filter === 'locked') return !item.unlocked;
    return true;
  });

  return (
    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 space-y-6">
      {/* Cabeçalho + Rank */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <h2 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Conquistas ({unlockedCount}/{items.length})
            </h2>
            <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${rank.color}`}>
              {rank.label}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Progresso total: <span className="font-bold text-white">{overallPct}%</span> desbloqueado com base no seu histórico.
          </p>
        </div>

        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Todas (${items.length})` },
            { value: 'unlocked', label: `Obtidas (${unlockedCount})` },
            { value: 'locked', label: `Faltam (${items.length - unlockedCount})` },
          ]}
        />
      </div>

      {/* Barra de progresso global */}
      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-amber-400 rounded-full transition-all duration-700"
          style={{ width: `${overallPct}%` }}
        />
      </div>

      {/* Grid de Conquistas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredItems.map((ach) => {
          const AchIcon = ach.icon;
          const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));

          return (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-3 ${
                ach.unlocked
                  ? 'bg-white/[0.04] border-white/15'
                  : 'bg-slate-950/50 border-white/5 opacity-75'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    ach.unlocked
                      ? 'bg-white/5 border-white/15'
                      : 'bg-slate-900 border-white/5 text-slate-500'
                  }`}
                >
                  {ach.unlocked ? (
                    <AchIcon className={`w-4 h-4 ${ach.color}`} />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0 flex-grow">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-xs font-bold truncate ${ach.unlocked ? 'text-white' : 'text-slate-300'}`}>
                      {ach.title}
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 tabular-nums shrink-0">
                      {Math.min(ach.progress, ach.target)}/{ach.target}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {ach.description}
                  </p>
                </div>
              </div>

              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    ach.unlocked ? 'bg-emerald-400' : 'bg-blue-500/70'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
