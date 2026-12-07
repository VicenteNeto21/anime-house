import { AniListAPI, type Anime } from '@/lib/api';

export type NatalCategory = 'familia' | 'filmes' | 'romance' | 'maratona';

export interface NatalAiPick {
  anime: Anime;
  category: NatalCategory;
  reason: string;
  aiGenerated: boolean;
}

interface RawAiSuggestion {
  title?: string;
  category?: string;
  reason?: string;
}

const VALID_CATEGORIES = new Set<NatalCategory>(['familia', 'filmes', 'romance', 'maratona']);

function extractJsonArray(text: string): RawAiSuggestion[] {
  try {
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');
    if (start === -1 || end === -1 || end <= start) return [];
    const parsed = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(parsed) ? (parsed as RawAiSuggestion[]) : [];
  } catch {
    return [];
  }
}

async function queryPollinationsJson(prompt: string): Promise<RawAiSuggestion[]> {
  const models = ['openai', 'mistral'];
  for (const model of models) {
    try {
      const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=${model}&seed=2512`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(6500),
        next: { revalidate: 86400 },
      });
      if (!res.ok) continue;
      const text = await res.text();
      const parsed = extractJsonArray(text);
      if (parsed.length > 0) return parsed;
    } catch {
      // Tenta o próximo modelo gratuito
    }
  }
  return [];
}

async function resolveTitlesOnAniList(
  suggestions: RawAiSuggestion[],
  aiGenerated: boolean
): Promise<NatalAiPick[]> {
  const settled = await Promise.all(
    suggestions.slice(0, 20).map(async (s) => {
      const title = s.title?.trim();
      if (!title) return null;
      const matches = await AniListAPI.search(title).catch(() => []);
      const best = matches[0];
      if (!best) return null;

      const rawCat = (s.category || '').toLowerCase() as NatalCategory;
      const isMovie = best.format === 'Filme' || best.format === 'MOVIE';
      const category: NatalCategory = VALID_CATEGORIES.has(rawCat)
        ? rawCat
        : isMovie
          ? 'filmes'
          : 'maratona';

      return {
        anime: best,
        category,
        reason:
          (s.reason || '').trim() ||
          'Recomendado para assistir no clima de Natal e Ano Novo.',
        aiGenerated,
      } satisfies NatalAiPick;
    })
  );

  const seen = new Set<string>();
  const unique: NatalAiPick[] = [];
  for (const item of settled) {
    if (!item) continue;
    const key = String(item.anime.id);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

/**
 * Curadoria de Natal & Ano Novo gerada pela IA gratuita Pollinations.ai
 * com resolução real na AniList e fallback automático por temporada/filmes.
 */
export async function getNatalAiCuratedSelection(): Promise<{
  picks: NatalAiPick[];
  poweredByAi: boolean;
}> {
  const prompt = [
    'Você é um curador especialista em animes no Brasil.',
    'Liste exatamente 18 animes e filmes ideais para assistir no Natal e Ano Novo (família, filmes emocionantes, romances de inverno e maratonas aconchegantes).',
    'Responda APENAS com um array JSON válido, sem markdown, neste formato:',
    '[{"title":"Nome oficial em romaji ou inglês","category":"familia|filmes|romance|maratona","reason":"Motivo curto em português (até 110 caracteres)"}]',
  ].join(' ');

  const aiSuggestions = await queryPollinationsJson(prompt);
  let picks = await resolveTitlesOnAniList(aiSuggestions, true);
  const poweredByAi = picks.length >= 6;

  // Se a IA gratuita estiver lenta ou retornar poucos itens, completa dinamicamente via AniList
  if (picks.length < 16) {
    const [moviesRes, winterRes, romanceRes] = await Promise.all([
      AniListAPI.browse({ format: 'MOVIE', sort: 'SCORE_DESC', perPage: 10 }).catch(() => ({
        media: [],
      })),
      AniListAPI.browse({
        season: 'WINTER',
        genre: 'Slice of Life',
        sort: 'SCORE_DESC',
        perPage: 10,
      }).catch(() => ({ media: [] })),
      AniListAPI.browse({ genre: 'Romance', sort: 'POPULARITY_DESC', perPage: 10 }).catch(() => ({
        media: [],
      })),
    ]);

    const seen = new Set(picks.map((p) => String(p.anime.id)));
    const pushFallback = (list: Anime[], category: NatalCategory, reason: string) => {
      for (const anime of list) {
        const id = String(anime.id);
        if (seen.has(id)) continue;
        seen.add(id);
        picks.push({ anime, category, reason, aiGenerated: false });
      }
    };

    pushFallback(moviesRes.media, 'filmes', 'Filme aclamado ideal para sessão cinema em família no fim de ano.');
    pushFallback(winterRes.media, 'familia', 'Clima acolhedor de inverno e amizade para relaxar no recesso.');
    pushFallback(romanceRes.media, 'romance', 'Romance envolvente perfeito para maratonar nas férias.');
    picks = picks.slice(0, 24);
  }

  return { picks, poweredByAi };
}

/**
 * Recomendação sob demanda via IA gratuita Pollinations.ai para o Consultor de Natal.
 */
export async function askNatalAiRecommendation(mood: string): Promise<NatalAiPick[]> {
  const cleanMood = mood.trim().slice(0, 140);
  const prompt = [
    `O usuário quer recomendações de animes ou filmes para assistir no Natal/Ano Novo com este perfil: "${cleanMood}".`,
    'Sugira exatamente 4 títulos reais e populares.',
    'Responda APENAS com um array JSON válido sem markdown:',
    '[{"title":"Nome do anime em inglês ou romaji","category":"familia|filmes|romance|maratona","reason":"Por que combina com esse pedido em português (até 110 caracteres)"}]',
  ].join(' ');

  const aiSuggestions = await queryPollinationsJson(prompt);
  const picks = await resolveTitlesOnAniList(aiSuggestions, true);
  if (picks.length > 0) return picks.slice(0, 4);

  // Fallback rápido via AniList se a IA gratuita oscilar
  const { media } = await AniListAPI.browse({ sort: 'SCORE_DESC', perPage: 4 }).catch(() => ({
    media: [],
  }));
  return media.map((anime) => ({
    anime,
    category: anime.format === 'Filme' ? 'filmes' : 'maratona',
    reason: 'Sugestão em destaque bem avaliada para maratonar no fim de ano.',
    aiGenerated: false,
  }));
}
