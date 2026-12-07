import { Quote } from 'lucide-react';
import { getQuoteOfTheDay } from '@/lib/animechan';

export default async function QuoteOfTheDay() {
  const quote = await getQuoteOfTheDay();

  return (
    <section className="container mx-auto px-4 lg:px-8 py-4 sm:py-6">
      <div className="bg-slate-900/50 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl sm:rounded-2xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-400">
            <Quote className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-400 block mb-2">
              Frase do Dia
            </span>
            <p className="text-sm md:text-base font-medium text-slate-100 leading-relaxed italic">
              &ldquo;{quote.content}&rdquo;
            </p>
            <p className="text-xs font-bold text-slate-400 mt-2.5">
              — <span className="text-white">{quote.character}</span>{' '}
              <span className="text-slate-500">({quote.anime})</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
