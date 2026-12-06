'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Drawer } from 'vaul';
import { Flag, X, Send, Loader2 } from 'lucide-react';

interface ReportEpisodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  animeId: number;
  animeTitle: string;
  episode: number;
  activeSourceId: string;
}

const REPORT_REASONS = [
  { id: 'broken_player', label: 'Player travando ou fora do ar' },
  { id: 'wrong_episode', label: 'Episódio errado ou fora de ordem' },
  { id: 'audio_subtitles', label: 'Sem legenda ou áudio incorreto' },
  { id: 'other', label: 'Outro problema' },
] as const;

export default function ReportEpisodeModal({
  isOpen,
  onClose,
  animeId,
  animeTitle,
  episode,
  activeSourceId,
}: ReportEpisodeModalProps) {
  const [reason, setReason] = useState<string>('broken_player');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animeId,
          animeTitle,
          episode,
          sourceId: activeSourceId,
          reason,
          details,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erro ao enviar reporte.');
      }

      toast.success('Problema reportado! Obrigado por ajudar a melhorar o catálogo.');
      setDetails('');
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar o reporte.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-lg rounded-t-3xl sm:rounded-2xl sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 bg-slate-900 border border-white/10 p-6 outline-none"
        >
          {/* Mobile drag handle */}
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/15 sm:hidden" />

          <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <Flag className="w-4 h-4 text-rose-400" />
              </div>
              <div>
                <Drawer.Title className="text-sm font-black uppercase tracking-wider text-white">
                  Reportar Problema
                </Drawer.Title>
                <p className="text-[11px] text-slate-400 truncate max-w-[260px]">
                  {animeTitle} • Episódio {episode}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela de reporte"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                Qual o problema?
              </label>
              <div className="grid grid-cols-1 gap-2">
                {REPORT_REASONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReason(item.id)}
                    className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      reason === item.id
                        ? 'bg-blue-600/15 border-blue-500 text-white'
                        : 'bg-slate-800/50 border-white/5 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1.5"
              >
                Detalhes (opcional)
              </label>
              <textarea
                id="report-details"
                rows={3}
                maxLength={300}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Ex: Servidor StreamBetter travou aos 12:30, ou legenda dessincronizada..."
                className="w-full rounded-xl bg-slate-950/80 border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Enviar Reporte
              </button>
            </div>
          </form>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
