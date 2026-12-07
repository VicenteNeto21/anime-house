import type { ActivityHistoryItem } from '@/components/profile/ActivityHeatmap';

export interface GenreStat {
  genre: string;
  count: number;
}

export interface StudioStat {
  studio?: { name?: string };
  count: number;
}

export interface ScoreStat {
  score: number;
  count: number;
}

export interface FavoriteChar {
  id: number;
  name: { full: string };
  image: { large: string };
}

export interface FavoriteAnime {
  id: number;
  title: { romaji?: string; english?: string };
  coverImage: { large: string };
}

export interface ProfileUser {
  id?: number;
  name: string;
  avatar: { large: string };
  bannerImage?: string | null;
  provider?: 'anilist' | 'myanimelist' | 'google';
  isGoogleOnly?: boolean;
  statistics?: {
    anime?: {
      count?: number;
      minutesWatched?: number;
      episodesWatched?: number;
      meanScore?: number;
      genres?: GenreStat[];
      studios?: StudioStat[];
      scores?: ScoreStat[];
    };
  };
  favourites?: {
    anime?: {
      nodes?: FavoriteAnime[];
    };
    characters?: {
      nodes?: FavoriteChar[];
    };
  };
  stats?: {
    activityHistory?: ActivityHistoryItem[];
  };
}

export interface MediaListEntry {
  id: number;
  malId?: number;
  progress: number;
  score?: number;
  media: {
    id: number;
    title: { romaji?: string; english?: string };
    coverImage: { large: string };
    episodes?: number | null;
    format?: string;
    averageScore?: number | null;
    status?: string;
  };
}

export interface MediaListGroup {
  name: string;
  status: string;
  entries: MediaListEntry[];
}

export const GENRE_MAP: Record<string, { label: string }> = {
  Action: { label: 'Ação' },
  Adventure: { label: 'Aventura' },
  Comedy: { label: 'Comédia' },
  Drama: { label: 'Drama' },
  Ecchi: { label: 'Ecchi' },
  Fantasy: { label: 'Fantasia' },
  Horror: { label: 'Terror' },
  'Mahou Shoujo': { label: 'Mahou Shoujo' },
  Mecha: { label: 'Mecha' },
  Music: { label: 'Música' },
  Mystery: { label: 'Mistério' },
  Psychological: { label: 'Psicológico' },
  Romance: { label: 'Romance' },
  'Sci-Fi': { label: 'Ficção Científica' },
  'Slice of Life': { label: 'Slice of Life' },
  Sports: { label: 'Esportes' },
  Supernatural: { label: 'Sobrenatural' },
  Thriller: { label: 'Suspense' },
};

export const LIST_TABS = [
  { id: 'CURRENT', label: 'Assistindo' },
  { id: 'COMPLETED', label: 'Completos' },
  { id: 'PLANNING', label: 'Planejados' },
  { id: 'PAUSED', label: 'Pausados' },
  { id: 'DROPPED', label: 'Dropados' },
];
