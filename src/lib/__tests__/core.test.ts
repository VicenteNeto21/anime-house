import { describe, it, expect } from 'vitest';
import { isValidMagnetUri, sanitizeMagnetUri } from '@/lib/security/magnet';
import { getEmbedSources, getMovieEmbedSources } from '@/lib/embeds';
import { normalizeTitle, diceCoefficient } from '@/lib/similarity';

describe('Magnet security helpers', () => {
  it('aceita magnet válido com aspas simples no dn', () => {
    const magnet = "magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=Frieren's+Journey";
    expect(isValidMagnetUri(magnet)).toBe(true);
    const sanitized = sanitizeMagnetUri(magnet);
    expect(sanitized).not.toBeNull();
    expect(sanitized).toContain('0123456789abcdef0123456789abcdef01234567');
  });

  it('rejeita magnet inválido ou com tag HTML', () => {
    expect(isValidMagnetUri('https://example.com')).toBe(false);
    expect(isValidMagnetUri('magnet:?xt=urn:btih:12345<script>')).toBe(false);
  });
});

describe('Embed sources builder', () => {
  it('gera múltiplas fontes quando há tmdbId, anilistId e malId', () => {
    const sources = getEmbedSources(12345, 2, 5, 'leg', 'ao-no-hako', 'tt12345', 189123, 56789);
    const ids = sources.map((s) => s.id);
    expect(ids).toContain('streambetter');
    expect(ids).toContain('embedplay');
    expect(ids).toContain('cno');
    expect(ids).toContain('zoko');
    expect(ids).toContain('vidlink');
  });

  it('gera fontes para filmes sem erros', () => {
    const sources = getMovieEmbedSources(129, 'dub', 'spirited-away', 'tt0245429', 199, 199);
    expect(sources.length).toBeGreaterThan(3);
  });
});

describe('Similarity helpers', () => {
  it('normaliza títulos removendo acentos e sufixos de temporada', () => {
    expect(normalizeTitle('Ao no Hako: 2nd Season', true)).toBe('ao no hako');
  });

  it('calcula similaridade alta entre títulos equivalentes', () => {
    const score = diceCoefficient(
      normalizeTitle('Kimetsu no Yaiba'),
      normalizeTitle('Kimetsu no Yaiba!')
    );
    expect(score).toBe(1);
  });
});
