import { translateBatchToPtBr } from './anizip';

export interface AnimeQuote {
  content: string;
  character: string;
  anime: string;
}

const FALLBACK_QUOTES: AnimeQuote[] = [
  {
    content: 'Se você não arriscar a sua vida, não poderá criar um futuro.',
    character: 'Monkey D. Luffy',
    anime: 'One Piece',
  },
  {
    content: 'O mundo não é perfeito, mas está lá para nós tentando o seu melhor. É isso que o torna tão bonito.',
    character: 'Roy Mustang',
    anime: 'Fullmetal Alchemist: Brotherhood',
  },
  {
    content: 'A diferença entre um novato e um mestre é que o mestre já falhou mais vezes do que o novato tentou.',
    character: 'Koro-sensei',
    anime: 'Assassination Classroom',
  },
  {
    content: 'Não viva a vida de outra pessoa. Encontre o seu próprio caminho e siga em frente.',
    character: 'Frieren',
    anime: 'Sousou no Frieren',
  },
];

export async function getQuoteOfTheDay(): Promise<AnimeQuote> {
  try {
    const res = await fetch('https://api.animechan.io/v1/quotes/random', {
      headers: { 'User-Agent': 'AnimeHouse/1.0' },
      signal: AbortSignal.timeout(3500),
      next: { revalidate: 86400 },
    });

    if (res.ok) {
      const json = (await res.json()) as {
        status?: string;
        data?: {
          content?: string;
          anime?: { name?: string };
          character?: { name?: string };
        };
      };

      const rawContent = json?.data?.content?.trim();
      const character = json?.data?.character?.name?.trim();
      const anime = json?.data?.anime?.name?.trim();

      if (rawContent && character && anime) {
        const [translated] = await translateBatchToPtBr([rawContent]);
        return {
          content: translated || rawContent,
          character,
          anime,
        };
      }
    }
  } catch {
    // Fallback local
  }

  const dayIndex = new Date().getDate() % FALLBACK_QUOTES.length;
  return FALLBACK_QUOTES[dayIndex];
}
