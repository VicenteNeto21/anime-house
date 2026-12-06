/**
 * EMBED_PROVIDERS // LIB_EMBEDS v4.2
 *
 * Provedores selecionados de alta qualidade:
 * - Provedor 1: StreamBetter Oficial (streambetter.shop) - TMDB VIP Multi-Fontes
 * - Provedor 2: EmbedPlay Oficial (embedplayapi.top) - TMDB/IMDB VIP
 * - Provedor 3: Player Ultra HLS Direto (ArtPlayer)
 * - Provedor P2P: Webtor (Torrent)
 */

export type AudioOption = 'default' | 'dub' | 'leg';

export interface EmbedSource {
  id: string;
  name: string;
  provider:
    | 'streambetter'
    | 'embedplay'
    | 'cno'
    | 'zoko'
    | 'vidlink'
    | '1337embed'
    | 'megaplay'
    | 'vidfast'
    | 'vidsrc'
    | 'embedsu'
    | 'smashystream'
    | '2embed'
    | 'maximaimg'
    | 'webtor'
    | string;
  url: string;
  server?: string;
  audioLabel?: string;
  type?: 'iframe' | 'video';
  isAsync?: boolean;
}

// ─────────────────────────────────────────────
// 1. StreamBetter Oficial API (streambetter.shop / streambetter.lat)
// ─────────────────────────────────────────────
export const StreamBetterAPI = {
  baseUrl: 'https://streambetter.shop',

  /**
   * Obtém a URL do player para episódios de séries/animes via TMDB ID
   * Formato: https://streambetter.shop/serie/{tmdb_id}/{temporada}/{episodio}
   */
  getEpisodeUrl(
    tmdbId: string | number,
    season = 1,
    episode = 1,
    startSeconds?: number,
    fonte?: string
  ): string {
    const base = `https://streambetter.shop/serie/${tmdbId}/${season}/${episode}`;
    const params = new URLSearchParams();
    if (startSeconds && startSeconds > 0) params.set('start', String(Math.floor(startSeconds)));
    if (fonte) params.set('fonte', fonte);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  },

  /**
   * Obtém a URL do player para filmes via TMDB ID
   * Formato: https://streambetter.shop/filme/{tmdb_id}
   */
  getMovieUrl(tmdbId: string | number, startSeconds?: number, fonte?: string): string {
    const base = `https://streambetter.shop/filme/${tmdbId}`;
    const params = new URLSearchParams();
    if (startSeconds && startSeconds > 0) params.set('start', String(Math.floor(startSeconds)));
    if (fonte) params.set('fonte', fonte);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  },
};

// ─────────────────────────────────────────────
// 2. EmbedPlay Oficial API (embedplayapi.top)
// ─────────────────────────────────────────────
export const EmbedPlayAPI = {
  baseUrl: 'https://embedplayapi.top',

  /**
   * Obtém a URL do player para um episódio específico via TMDB ou IMDB ID
   * Formato: https://embedplayapi.top/embed/{TMDB_ID}/{SEASON}/{EPISODE}
   */
  getEpisodeUrl(tmdbOrImdbId: string | number, season = 1, episode = 1): string {
    return `https://embedplayapi.top/embed/${tmdbOrImdbId}/${season}/${episode}`;
  },

  /**
   * Obtém a URL do player para um filme via TMDB ou IMDB ID
   * Formato: https://embedplayapi.top/embed/{TMDB_ID}
   */
  getMovieUrl(tmdbOrImdbId: string | number): string {
    return `https://embedplayapi.top/embed/${tmdbOrImdbId}`;
  },

  /**
   * Retorna a URL para verificar o status de disponibilidade
   */
  getStatusUrl(
    tmdbId: string | number,
    season = 1,
    episode = 1,
    type: 'movie' | 'tv' = 'tv'
  ): string {
    return type === 'movie'
      ? `https://embedplayapi.top/api/status?tmdb=${tmdbId}&type=movie`
      : `https://embedplayapi.top/api/status?tmdb=${tmdbId}&sea=${season}&epi=${episode}&type=tv`;
  },

  /**
   * Verifica disponibilidade no banco do EmbedPlay
   */
  async checkAvailability(
    tmdbId: string | number,
    season = 1,
    episode = 1,
    type: 'movie' | 'tv' = 'tv'
  ): Promise<boolean> {
    try {
      const url = EmbedPlayAPI.getStatusUrl(tmdbId, season, episode, type);
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 3600 },
      });
      if (!res.ok) return false;
      const json = await res.json();
      return json?.status === 'success';
    } catch {
      return false;
    }
  },
};

// ─────────────────────────────────────────────
// 3. Cno.to AniList Direct Embed (beta.cno.to)
// ─────────────────────────────────────────────
export const CnoAPI = {
  baseUrl: 'https://beta.cno.to',

  getEpisodeUrl(
    anilistId: string | number,
    slug: string,
    episode = 1,
    audio: AudioOption = 'default'
  ): string {
    const cleanSlug = (slug || 'anime').toLowerCase().trim();
    const lang = audio === 'dub' ? 'dub' : 'sub';
    return `https://beta.cno.to/watch/${cleanSlug}-${anilistId}/${episode}?lang=${lang}&embed=ani`;
  },
};

// ─────────────────────────────────────────────
// 4. ZokoAnime MAL Embed (zokoanime.video)
// ─────────────────────────────────────────────
export const ZokoAPI = {
  getEpisodeUrl(
    malId: string | number,
    episode = 1,
    audio: AudioOption = 'default',
    backup = false
  ): string {
    const lang = audio === 'dub' ? 'dub' : 'sub';
    const base = `https://zokoanime.video/stream/mal/${malId}/${episode}/${lang}`;
    return backup
      ? `${base}?s=backup&autostart=true&asi=0&autonext=0`
      : `${base}?autostart=true&asi=0&autonext=0`;
  },
};

// ─────────────────────────────────────────────
// 5. VidLink / 1337embed / MegaPlay (Internacionais)
// ─────────────────────────────────────────────
export const InternationalEmbedAPI = {
  getVidLinkAnimeUrl(malId: string | number, episode = 1, audio: AudioOption = 'default'): string {
    const lang = audio === 'dub' ? 'dub' : 'sub';
    return `https://vidlink.pro/anime/${malId}/${episode}/${lang}?primaryColor=3b82f6`;
  },
  getVidLinkMovieUrl(tmdbId: string | number): string {
    return `https://vidlink.pro/movie/${tmdbId}?primaryColor=3b82f6`;
  },
  get1337AnimeUrl(anilistId: string | number, episode = 1, audio: AudioOption = 'default'): string {
    const lang = audio === 'dub' ? 'dub' : 'sub';
    return `https://1337embed.wtf/embed/anime/${anilistId}/${episode}?audio=${lang}`;
  },
  get1337MovieUrl(tmdbId: string | number): string {
    return `https://1337embed.wtf/embed/movie/${tmdbId}`;
  },
  getMegaPlayAnimeUrl(
    anilistId: string | number,
    episode = 1,
    audio: AudioOption = 'default'
  ): string {
    const lang = audio === 'dub' ? 'dub' : 'sub';
    return `https://megaplay.buzz/stream/ani/${anilistId}/${episode}/${lang}`;
  },
  getVidFastTvUrl(tmdbId: string | number, season = 1, episode = 1): string {
    return `https://vidfast.pro/tv/${tmdbId}/${season}/${episode}?sub=pt&theme=3b82f6`;
  },
  getVidFastMovieUrl(tmdbId: string | number): string {
    return `https://vidfast.pro/movie/${tmdbId}?sub=pt&theme=3b82f6`;
  },
  getVidSrcTvUrl(tmdbOrImdbId: string | number, season = 1, episode = 1): string {
    return `https://vidsrc.to/embed/tv/${tmdbOrImdbId}/${season}/${episode}?ds_lang=pt`;
  },
  getVidSrcMovieUrl(tmdbOrImdbId: string | number): string {
    return `https://vidsrc.to/embed/movie/${tmdbOrImdbId}?ds_lang=pt`;
  },
  getEmbedSuTvUrl(tmdbId: string | number, season = 1, episode = 1): string {
    return `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`;
  },
  getEmbedSuMovieUrl(tmdbId: string | number): string {
    return `https://embed.su/embed/movie/${tmdbId}`;
  },
  getSmashyTvUrl(tmdbId: string | number, season = 1, episode = 1): string {
    return `https://player.smashystream.com/tv/${tmdbId}?s=${season}&e=${episode}`;
  },
  getSmashyMovieUrl(tmdbId: string | number): string {
    return `https://player.smashystream.com/movie/${tmdbId}`;
  },
  get2EmbedTvUrl(tmdbId: string | number, season = 1, episode = 1): string {
    return `https://www.2embed.cc/embedtv/${tmdbId}&s=${season}&e=${episode}`;
  },
  get2EmbedMovieUrl(tmdbId: string | number): string {
    return `https://www.2embed.cc/embed/${tmdbId}`;
  },
};

// ─────────────────────────────────────────────
// 4. MaximaImg Direct HLS API (cdn-sv01.maximaimg.online)
// ─────────────────────────────────────────────
export const MaximaImgAPI = {
  getEpisodeUrl(slug: string, episode = 1): string {
    const epPad = episode.toString().padStart(2, '0');
    const cleanSlug = slug.toLowerCase().trim();
    const firstLetter = (cleanSlug.charAt(0) || 'a').toLowerCase();
    return `https://cdn-sv01.maximaimg.online/stream/${firstLetter}/${cleanSlug}/${epPad}.mp4/index.m3u8`;
  },
};

/**
 * Gera todas as fontes de streaming disponíveis para o episódio.
 * Ordem de prioridade recomendada:
 * 1. StreamBetter Oficial (streambetter.shop) - TMDB VIP Multi-Fontes
 * 2. EmbedPlay Oficial (embedplayapi.top) - TMDB/IMDB VIP
 * 3. Player Ultra HLS (maximaimg) - Direto ArtPlayer
 */
interface BuildSourcesOptions {
  isMovie: boolean;
  tmdbId?: string | number;
  season?: number;
  episode?: number;
  audio?: AudioOption;
  slug?: string;
  imdbId?: string;
  anilistId?: string | number;
  malId?: string | number;
}

function buildSources({
  isMovie,
  tmdbId = '',
  season = 1,
  episode = 1,
  audio = 'default',
  slug,
  imdbId,
  anilistId,
  malId,
}: BuildSourcesOptions): EmbedSource[] {
  const sources: EmbedSource[] = [];
  const mainId = tmdbId || imdbId;
  const subOrDub = audio === 'dub' ? 'DUB' : 'SUB';

  // 1. Provedor Primário: StreamBetter Oficial (streambetter.shop)
  if (tmdbId) {
    sources.push({
      id: 'streambetter',
      name: 'StreamBetter (Multi-Fontes)',
      provider: 'streambetter',
      url: isMovie
        ? StreamBetterAPI.getMovieUrl(tmdbId)
        : StreamBetterAPI.getEpisodeUrl(tmdbId, season, episode),
      audioLabel: 'AUTO',
      type: 'iframe',
    });

    if (!isMovie && season > 1) {
      sources.push({
        id: 'streambetter-s1',
        name: 'StreamBetter (Temporada 1)',
        provider: 'streambetter',
        url: StreamBetterAPI.getEpisodeUrl(tmdbId, 1, episode),
        audioLabel: 'AUTO',
        type: 'iframe',
      });
    }
  }

  // 2. Provedor Secundário: EmbedPlay Oficial (embedplayapi.top) - TMDB / IMDb
  if (mainId) {
    sources.push({
      id: 'embedplay',
      name: 'EmbedPlay (Oficial)',
      provider: 'embedplay',
      url: isMovie
        ? EmbedPlayAPI.getMovieUrl(mainId)
        : EmbedPlayAPI.getEpisodeUrl(mainId, season, episode),
      audioLabel: 'AUTO',
      type: 'iframe',
    });

    if (!isMovie && season > 1) {
      sources.push({
        id: 'embedplay-s1',
        name: 'EmbedPlay (Temporada 1)',
        provider: 'embedplay',
        url: EmbedPlayAPI.getEpisodeUrl(mainId, 1, episode),
        audioLabel: 'AUTO',
        type: 'iframe',
      });
    }
  }

  if (anilistId) {
    sources.push({
      id: 'cno',
      name: 'Cno.to (AniList HD)',
      provider: 'cno',
      url: CnoAPI.getEpisodeUrl(anilistId, slug || 'anime', episode, audio),
      audioLabel: audio === 'dub' ? 'DUB' : 'LEG',
      type: 'iframe',
    });
  }

  if (malId) {
    sources.push({
      id: 'zoko',
      name: 'ZokoAnime (Principal)',
      provider: 'zoko',
      url: ZokoAPI.getEpisodeUrl(malId, episode, audio, false),
      audioLabel: subOrDub,
      type: 'iframe',
    });
    if (!isMovie) {
      sources.push({
        id: 'zoko-backup',
        name: 'ZokoAnime (Backup)',
        provider: 'zoko',
        url: ZokoAPI.getEpisodeUrl(malId, episode, audio, true),
        audioLabel: subOrDub,
        type: 'iframe',
      });
    }
    sources.push({
      id: 'vidlink',
      name: 'VidLink (HD)',
      provider: 'vidlink',
      url:
        isMovie && tmdbId
          ? InternationalEmbedAPI.getVidLinkMovieUrl(tmdbId)
          : InternationalEmbedAPI.getVidLinkAnimeUrl(malId, episode, audio),
      audioLabel: subOrDub,
      type: 'iframe',
    });
  } else if (isMovie && tmdbId) {
    sources.push({
      id: 'vidlink',
      name: 'VidLink (HD)',
      provider: 'vidlink',
      url: InternationalEmbedAPI.getVidLinkMovieUrl(tmdbId),
      type: 'iframe',
    });
  }

  if (anilistId) {
    if (!isMovie) {
      sources.push({
        id: '1337embed',
        name: '1337embed (AniList)',
        provider: '1337embed',
        url: InternationalEmbedAPI.get1337AnimeUrl(anilistId, episode, audio),
        audioLabel: subOrDub,
        type: 'iframe',
      });
    }
    sources.push({
      id: 'megaplay',
      name: 'MegaPlay (AniList)',
      provider: 'megaplay',
      url: InternationalEmbedAPI.getMegaPlayAnimeUrl(anilistId, episode, audio),
      audioLabel: subOrDub,
      type: 'iframe',
    });
  }

  if (tmdbId) {
    if (isMovie && !sources.some((s) => s.id === '1337embed')) {
      sources.push({
        id: '1337embed',
        name: '1337embed (HD)',
        provider: '1337embed',
        url: InternationalEmbedAPI.get1337MovieUrl(tmdbId),
        type: 'iframe',
      });
    }

    const tmdbCcProviders: Array<{ id: string; name: string; provider: string; url: string }> = [
      {
        id: 'vidfast',
        name: 'VidFast (Multi-CC)',
        provider: 'vidfast',
        url: isMovie
          ? InternationalEmbedAPI.getVidFastMovieUrl(tmdbId)
          : InternationalEmbedAPI.getVidFastTvUrl(tmdbId, season, episode),
      },
      {
        id: 'vidsrc',
        name: 'VidSrc.to (Multi-CC)',
        provider: 'vidsrc',
        url: isMovie
          ? InternationalEmbedAPI.getVidSrcMovieUrl(tmdbId)
          : InternationalEmbedAPI.getVidSrcTvUrl(tmdbId, season, episode),
      },
      {
        id: 'embedsu',
        name: 'Embed.su (Multi-CC)',
        provider: 'embedsu',
        url: isMovie
          ? InternationalEmbedAPI.getEmbedSuMovieUrl(tmdbId)
          : InternationalEmbedAPI.getEmbedSuTvUrl(tmdbId, season, episode),
      },
      {
        id: 'smashystream',
        name: 'SmashyStream (Multi-CC)',
        provider: 'smashystream',
        url: isMovie
          ? InternationalEmbedAPI.getSmashyMovieUrl(tmdbId)
          : InternationalEmbedAPI.getSmashyTvUrl(tmdbId, season, episode),
      },
      {
        id: '2embed',
        name: '2Embed (Multi-CC)',
        provider: '2embed',
        url: isMovie
          ? InternationalEmbedAPI.get2EmbedMovieUrl(tmdbId)
          : InternationalEmbedAPI.get2EmbedTvUrl(tmdbId, season, episode),
      },
    ];

    tmdbCcProviders.forEach((p) =>
      sources.push({ ...p, audioLabel: 'CC', type: 'iframe' })
    );
  }

  if (slug) {
    sources.push({
      id: 'maximaimg',
      name: 'Player Ultra HLS (Sem Anúncios)',
      provider: 'maximaimg',
      url: MaximaImgAPI.getEpisodeUrl(slug, isMovie ? 1 : episode),
      audioLabel: audio === 'dub' ? 'DUB' : 'LEG',
      type: 'video',
    });
  }

  return sources;
}

/**
 * Gera todas as fontes de streaming disponíveis para o episódio.
 */
export function getEmbedSources(
  tmdbId: string | number = '',
  season = 1,
  episode = 1,
  audio: AudioOption = 'default',
  slug?: string,
  imdbId?: string,
  anilistId?: string | number,
  malId?: string | number
): EmbedSource[] {
  return buildSources({
    isMovie: false,
    tmdbId,
    season,
    episode,
    audio,
    slug,
    imdbId,
    anilistId,
    malId,
  });
}

/**
 * Fontes para filmes
 */
export function getMovieEmbedSources(
  tmdbId: string | number = '',
  audio: AudioOption = 'default',
  slug?: string,
  imdbId?: string,
  anilistId?: string | number,
  malId?: string | number
): EmbedSource[] {
  return buildSources({
    isMovie: true,
    tmdbId,
    season: 1,
    episode: 1,
    audio,
    slug,
    imdbId,
    anilistId,
    malId,
  });
}
