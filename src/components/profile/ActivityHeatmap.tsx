import { Activity } from 'lucide-react';

export interface ActivityHistoryItem {
  date: number;
  amount: number;
  level: number;
}

interface ActivityHeatmapProps {
  history?: ActivityHistoryItem[];
}

function getLevelColor(level: number): string {
  if (level <= 0) return 'bg-white/[0.04] border-white/5';
  if (level <= 2) return 'bg-blue-950/90 border-blue-800/40';
  if (level <= 5) return 'bg-blue-700/80 border-blue-500/40';
  if (level <= 8) return 'bg-blue-500 border-blue-400/50';
  return 'bg-sky-400 border-sky-300/60';
}

export default function ActivityHeatmap({ history = [] }: ActivityHeatmapProps) {
  // Últimas 52 semanas (364 dias) para preencher 100% da largura no desktop estilo GitHub
  const totalDays = 364;
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const historyMap = new Map<string, ActivityHistoryItem>();
  for (const item of history) {
    const d = new Date(item.date * 1000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    historyMap.set(key, item);
  }

  const days: Array<{ key: string; label: string; amount: number; level: number }> = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const entry = historyMap.get(key);

    days.push({
      key,
      label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
      amount: entry?.amount || 0,
      level: entry?.level || 0,
    });
  }

  const totalActions = history.reduce((acc, item) => acc + (item.amount || 0), 0);

  return (
    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <h2 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          Atividade Recente (Último Ano)
        </h2>
        <span className="text-[11px] font-bold text-slate-400">
          {totalActions.toLocaleString('pt-BR')} atualizações registradas
        </span>
      </div>

      <div className="w-full overflow-x-auto pb-2 scrollbar-none">
        <div className="grid grid-flow-col grid-rows-7 gap-1 w-full min-w-[680px]">
          {days.map((day) => (
            <div
              key={day.key}
              title={`${day.label}: ${day.amount} ${day.amount === 1 ? 'atualização' : 'atualizações'}`}
              className={`aspect-square w-full rounded-[3px] border transition-transform hover:scale-125 ${getLevelColor(day.level)}`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] font-semibold text-slate-400">
        <span>Menos</span>
        {[0, 2, 5, 8, 10].map((lvl) => (
          <span
            key={lvl}
            className={`w-3 h-3 rounded-[3px] border inline-block ${getLevelColor(lvl)}`}
          />
        ))}
        <span>Mais</span>
      </div>
    </div>
  );
}
