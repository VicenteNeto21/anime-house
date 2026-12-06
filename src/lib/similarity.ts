/**
 * SIMILARITY // LIB
 *
 * Motor de normalização e similaridade de títulos de anime
 * inspirado em mappers open-source (hianime-mapper / Anivexa-API).
 * Combina coeficiente Sørensen-Dice, distância de Levenshtein e
 * normalização de sufixos de temporada/formato.
 */

const SEASON_SUFFIX_REGEX =
  /\b(season\s*\d+|s\d+|\d+(?:st|nd|rd|th)\s*season|part\s*\d+|cour\s*\d+|ova|ona|specials?|movie|tv)\b/gi;

/**
 * Normaliza um título para comparação: remove acentos, pontuação e espaços extras.
 */
export function normalizeTitle(title: string, stripSeasonMarkers = false): string {
  let normalized = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`´"]/g, '')
    .replace(/[×✕]/g, 'x')
    .replace(/[:\-–—_.,!?/\\()[\]{}~*+]+/g, ' ');

  if (stripSeasonMarkers) {
    normalized = normalized.replace(SEASON_SUFFIX_REGEX, ' ');
  }

  return normalized.replace(/\s+/g, ' ').trim();
}

function getBigrams(str: string): Map<string, number> {
  const bigrams = new Map<string, number>();
  if (str.length < 2) {
    if (str.length === 1) bigrams.set(str, 1);
    return bigrams;
  }
  for (let i = 0; i < str.length - 1; i++) {
    const bg = str.slice(i, i + 2);
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  return bigrams;
}

/**
 * Coeficiente Sørensen-Dice baseado em bigramas (0 a 1).
 */
export function diceCoefficient(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  const mapA = getBigrams(a);
  const mapB = getBigrams(b);

  let intersection = 0;
  let totalA = 0;
  let totalB = 0;

  for (const count of mapA.values()) totalA += count;
  for (const count of mapB.values()) totalB += count;

  for (const [bg, countA] of mapA.entries()) {
    const countB = mapB.get(bg);
    if (countB) {
      intersection += Math.min(countA, countB);
    }
  }

  return totalA + totalB === 0 ? 0 : (2 * intersection) / (totalA + totalB);
}

/**
 * Similaridade normalizada por distância de Levenshtein (0 a 1).
 */
export function levenshteinSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  const m = a.length;
  const n = b.length;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }

  const maxLen = Math.max(m, n);
  return maxLen === 0 ? 1 : 1 - prev[n] / maxLen;
}

/**
 * Calcula pontuação de similaridade entre dois títulos de anime (0 a 1).
 */
export function calculateTitleSimilarity(query: string, candidate: string): number {
  const normA = normalizeTitle(query, false);
  const normB = normalizeTitle(candidate, false);

  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  const diceExact = diceCoefficient(normA, normB);
  const levExact = levenshteinSimilarity(normA, normB);
  let score = diceExact * 0.6 + levExact * 0.4;

  // Compara também ignorando marcadores de temporada quando ambos têm conteúdo
  const baseA = normalizeTitle(query, true);
  const baseB = normalizeTitle(candidate, true);
  if (baseA && baseB) {
    if (baseA === baseB) {
      score = Math.max(score, 0.92);
    } else {
      const baseScore = diceCoefficient(baseA, baseB) * 0.6 + levenshteinSimilarity(baseA, baseB) * 0.4;
      score = Math.max(score, baseScore * 0.94);
    }
  }

  return Math.min(1, score);
}

export interface TitleMatchResult<T> {
  item: T;
  score: number;
  matchedTitle: string;
}

/**
 * Encontra o melhor candidato em uma lista comparando múltiplos títulos de origem.
 */
export function findBestMatch<T>(
  targets: string | Array<string | null | undefined>,
  candidates: T[],
  getCandidateTitles: (item: T) => Array<string | null | undefined>,
  minScore = 0.55
): TitleMatchResult<T> | null {
  const targetList = (Array.isArray(targets) ? targets : [targets])
    .map((t) => t?.trim())
    .filter((t): t is string => Boolean(t));

  if (targetList.length === 0 || candidates.length === 0) return null;

  let best: TitleMatchResult<T> | null = null;

  for (const item of candidates) {
    const candidateTitles = getCandidateTitles(item)
      .map((t) => t?.trim())
      .filter((t): t is string => Boolean(t));

    for (const candidateTitle of candidateTitles) {
      for (const target of targetList) {
        const score = calculateTitleSimilarity(target, candidateTitle);
        if (score >= minScore && (!best || score > best.score)) {
          best = { item, score, matchedTitle: candidateTitle };
        }
      }
    }
  }

  return best;
}
