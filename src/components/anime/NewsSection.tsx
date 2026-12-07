import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { NewsAPI } from '@/lib/api';
import { ArrowRight, ChevronRight } from 'lucide-react';

export default async function NewsSection() {
  const { news } = await NewsAPI.getLatestNews(1, 4);

  if (!news || news.length === 0) return null;

  return (
    <section className="container mx-auto px-4 lg:px-8 mt-8 mb-10 sm:mt-12 sm:mb-16">
      <div className="flex items-center justify-between gap-3 mb-5 sm:mb-8">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-1.5 h-6 bg-blue-600 rounded-full shrink-0" />
          <h2 className="text-[15px] sm:text-xl md:text-2xl font-black text-white uppercase tracking-wider sm:tracking-widest truncate">
            Portal de Notícias
          </h2>
        </div>
        <Link 
          href="/noticias" 
          className="text-[10px] font-black text-blue-500 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2 group whitespace-nowrap shrink-0"
        >
          Ver Todas <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-6 overflow-x-auto md:overflow-visible hide-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
        {news.slice(0, 4).map((item) => (
          <a 
            key={item.id} 
            href={item.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="group w-[78vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none flex flex-col bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden hover:border-blue-500/30 transition-all shadow-xl hover:shadow-blue-500/5"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 78vw, (max-width: 1200px) 50vw, 25vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute top-3 left-3 px-2 py-1 bg-blue-600 rounded-lg text-[8px] font-black uppercase tracking-widest text-white shadow-lg">
                {item.category}
              </div>
            </div>
            <div className="p-4 sm:p-5 flex flex-col flex-grow">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                {item.date}
              </span>
              <h3 className="text-sm md:text-base font-black text-white leading-tight mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 mb-4 flex-grow">
                {item.excerpt}
              </p>
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5 text-[9px] font-black text-blue-500 uppercase tracking-widest">
                <span>Ler Matéria</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
