'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { BarChart3, Users } from 'lucide-react';
import type { Anime } from '@/lib/api';

interface AnimeScoreChartProps {
  stats?: Anime['stats'];
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  CURRENT: { label: 'Assistindo', color: '#3b82f6' },
  COMPLETED: { label: 'Completos', color: '#10b981' },
  PLANNING: { label: 'Na Fila', color: '#f59e0b' },
  PAUSED: { label: 'Pausados', color: '#64748b' },
  DROPPED: { label: 'Desistiram', color: '#f43f5e' },
};

function getScoreHexColor(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#3b82f6';
  if (score >= 40) return '#f59e0b';
  return '#f43f5e';
}

export default function AnimeScoreChart({ stats }: AnimeScoreChartProps) {
  if (!stats) return null;

  const scores = [...(stats.scoreDistribution || [])].sort((a, b) => a.score - b.score);
  const statuses = (stats.statusDistribution || []).filter(
    (s) => STATUS_META[s.status] && s.amount > 0
  );

  if (scores.length === 0 && statuses.length === 0) return null;

  const totalStatusVotes = statuses.reduce((acc, s) => acc + s.amount, 0);

  return (
    <section id="community-stats">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Estatísticas da Comunidade
        </h2>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          AniList Data
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {scores.length > 0 && (
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Distribuição de Notas (10 – 100)
            </h3>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scores} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                  <XAxis
                    dataKey="score"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                    formatter={(value) => [
                      `${Number(value || 0).toLocaleString('pt-BR')} votos`,
                      'Total',
                    ]}
                    labelFormatter={(label) => `Nota ${label}`}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={28}>
                    {scores.map((entry) => (
                      <Cell key={entry.score} fill={getScoreHexColor(entry.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {statuses.length > 0 && totalStatusVotes > 0 && (
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-6 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Status na Comunidade
              </h3>

              <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-800/80 mb-6">
                {statuses.map((item) => {
                  const pct = (item.amount / totalStatusVotes) * 100;
                  const meta = STATUS_META[item.status];
                  return (
                    <div
                      key={item.status}
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                      title={`${meta.label}: ${item.amount.toLocaleString('pt-BR')} (${pct.toFixed(1)}%)`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {statuses.map((item) => {
                const meta = STATUS_META[item.status];
                const pct = ((item.amount / totalStatusVotes) * 100).toFixed(1);
                return (
                  <div
                    key={item.status}
                    className="p-3 rounded-2xl bg-white/[0.03] border border-white/5"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-sm font-black text-white tabular-nums">
                      {item.amount.toLocaleString('pt-BR')}
                    </p>
                    <p className="text-[10px] text-slate-500 font-semibold">{pct}%</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
