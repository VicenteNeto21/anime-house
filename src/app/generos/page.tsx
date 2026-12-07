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

export default async function GenresPage() {
  const genres = await AniListAPI.getGenres();
  const genreMaps = AniListAPI.maps.genres;

  const topGenres = genres.slice(0, 20);
  const items: GenreStatItem[] = [];

  for (let i = 0; i < topGenres.length; i += 5) {
    const batch = topGenres.slice(i, i + 5);
    const batchResults = await Promise.all(
      batch.map(async (genre) => {
        try {
          const data = await AniListAPI.getGenreStats(genre);
          return {
            genre,
            label: genreMaps[genre] || genre,
            total: data.total,
            topTitle: data.topMedia?.title,
            topImage: data.topMedia?.banner || data.topMedia?.poster,
            topRating: data.topMedia?.rating,
          };
        } catch {
          return {
            genre,
            label: genreMaps[genre] || genre,
            total: 0,
          };
        }
      })
    );
    items.push(...batchResults);
  }

  return (
    <main className="pt-24 pb-20 container mx-auto px-4 lg:px-8">
      <div className="mb-6">
        <Breadcrumbs items={[{ label: 'Gêneros' }]} />
      </div>
      <GenresClient items={items} />
    </main>
  );
}
