'use client';

import Giscus from '@giscus/react';
import { MessageSquareText } from 'lucide-react';

interface CommentsSectionProps {
  term: string;
  title?: string;
}

const GISCUS_REPO = (process.env.NEXT_PUBLIC_GISCUS_REPO || 'VicenteNeto21/anime-house') as `${string}/${string}`;
const GISCUS_REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || '';
const GISCUS_CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || 'General';
const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '';

export default function CommentsSection({
  term,
  title = 'Comentários da Comunidade',
}: CommentsSectionProps) {
  const isConfigured = Boolean(GISCUS_REPO_ID && GISCUS_CATEGORY_ID);
  if (!isConfigured) return null;

  return (
    <section id="comments" className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          {title}
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <MessageSquareText className="w-3.5 h-3.5 text-blue-400" />
          Giscus
        </span>
      </div>

      <Giscus
        id="anime-house-comments"
        repo={GISCUS_REPO}
        repoId={GISCUS_REPO_ID}
        category={GISCUS_CATEGORY}
        categoryId={GISCUS_CATEGORY_ID}
        mapping="specific"
        term={term}
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme="dark_dimmed"
        lang="pt"
        loading="lazy"
      />
    </section>
  );
}
