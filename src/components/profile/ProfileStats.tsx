'use client';

import ActivityHeatmap from '@/components/profile/ActivityHeatmap';
import ProfileAchievements from '@/components/profile/ProfileAchievements';
import { ProfileBarChart } from '@/components/profile/ProfileCharts';
import { GENRE_MAP, type ProfileUser } from './types';

interface ProfileStatsProps {
  user: ProfileUser;
}

export default function ProfileStats({ user }: ProfileStatsProps) {
  const stats = user.statistics?.anime;

  return (
    <div className="space-y-6">
      {!user.isGoogleOnly && <ActivityHeatmap history={user.stats?.activityHistory} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-4">
            DNA de Gêneros
          </h2>
          <ProfileBarChart
            data={(stats?.genres || []).slice(0, 6).map((g) => ({
              name: GENRE_MAP[g.genre]?.label || g.genre,
              count: g.count,
            }))}
            defaultColor="#3b82f6"
            emptyText="Sem dados de gêneros ainda."
          />
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-4">
            Estúdios Mais Assistidos
          </h2>
          <ProfileBarChart
            data={(stats?.studios || []).slice(0, 6).map((st) => ({
              name: st.studio?.name || 'Estúdio',
              count: st.count,
            }))}
            defaultColor="#10b981"
            emptyText="Sem dados de estúdios ainda."
          />
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
              Suas Notas Atribuídas
            </h2>
            {stats?.scores && stats.scores.length > 0 && (
              <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md">
                {stats.scores.reduce((acc, s) => acc + s.count, 0)} notas
              </span>
            )}
          </div>

          {stats?.scores && stats.scores.length > 0 ? (
            <div className="flex-grow flex flex-col justify-end">
              <div className="h-44 flex items-end justify-between gap-2 border-b border-white/10 pb-2">
                {[...stats.scores]
                  .sort((a, b) => a.score - b.score)
                  .map((sc) => {
                    const maxScore = Math.max(...stats.scores!.map((x) => x.count), 1);
                    const pct = Math.max(12, Math.round((sc.count / maxScore) * 100));
                    return (
                      <div
                        key={sc.score}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 group"
                        title={`Nota ${sc.score}: ${sc.count} animes`}
                      >
                        <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                          {sc.count}
                        </span>
                        <div className="w-full flex-grow flex items-end justify-center">
                          <div
                            className="w-full max-w-[22px] bg-amber-500/85 group-hover:bg-amber-400 rounded-t-md transition-colors"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                {[...stats.scores]
                  .sort((a, b) => a.score - b.score)
                  .map((sc) => (
                    <span
                      key={sc.score}
                      className="flex-1 text-center text-[10px] font-bold text-slate-400 tabular-nums"
                    >
                      {sc.score}
                    </span>
                  ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Você ainda não atribuiu notas.</p>
          )}
        </div>
      </div>

      <ProfileAchievements stats={stats} />
    </div>
  );
}
