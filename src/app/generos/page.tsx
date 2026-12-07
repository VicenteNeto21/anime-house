import type { Metadata } from 'next';
import { AniListAPI } from '@/lib/api';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import GenresClient, { type GenreStatItem } from '@/components/anime/GenresClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Explorar Gêneros de Animes | Anime House',
  description:
    'Descubra os melhores animes por gênero: Ação, Romance, Fantasia, Mistério, Comédia, Esportes e muito mais.',
};

async function fetchAllGenresBatched(
  genres: string[],
  genreMaps: Record<string, string>
): Promise<GenreStatItem[]> {
  if (genres.length === 0) return [];

  // 1 única chamada GraphQL com aliases em vez de 20 chamadas sequenciais
  const fields = genres
    .map(
      (g, i) => `
      g${i}: Page(perPage: 1) {
        pageInfo { total }
        media(genre: ${JSON.stringify(g)}, sort: POPULARITY_DESC, type: ANIME, isAdult: false) {
          title { romaji english }
          coverImage { extraLarge large }
          bannerImage
          averageScore
        }
      }`
    )
    .join('\n');

  try {
    const data = await AniListAPI.query(`query { ${fields} }`, {});
    if (data) {
      return genres.map((genre, i) => {
        const block = data[`g${i}`];
        const media = block?.media?.[0];
        return {
          genre,
          label: genreMaps[genre] || genre,
          total: block?.pageInfo?.total || 0,
          topTitle: media ? AniListAPI.getPreferredTitle(media.title) : undefined,
          topImage: media?.bannerImage || media?.coverImage?.extraLarge || media?.coverImage?.large,
          topRating: media?.averageScore ?? undefined,
        };
      });
    }
  } catch {
    // Fallback abaixo se a query em lote falhar
  }

  return genres.map((genre) => ({
    genre,
    label: genreMaps[genre] || genre,
    total: 0,
  }));
}

export default async function GenresPage() {
  const genres = await AniListAPI.getGenres();
  const topGenres = genres.slice(0, 20);
  const items = await fetchAllGenresBatched(topGenres, AniListAPI.maps.genres);

  return (
    <main className="pt-24 pb-20 container mx-auto px-4 lg:px-8">
      <div className="mb-6">
        <Breadcrumbs items={[{ label: 'Gêneros' }]} />
      </div>
      <GenresClient items={items} />
    </main>
  );
}
