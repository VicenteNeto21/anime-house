import { ImageResponse } from 'next/og';
import { AniListAPI } from '@/lib/api';

export const alt = 'Anime House';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const anime = await AniListAPI.getDetails(id);

  if (!anime) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#020617',
            color: '#ffffff',
            fontSize: 48,
            fontWeight: 900,
          }}
        >
          ANIME HOUSE
        </div>
      ),
      size
    );
  }

  const genres = anime.genres?.slice(0, 3) || [];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#020617',
          backgroundImage:
            'radial-gradient(circle at 80% 20%, rgba(37, 99, 235, 0.25), transparent 55%)',
          padding: 48,
          gap: 44,
          alignItems: 'center',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Poster */}
        {anime.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anime.poster}
            alt={anime.title}
            width={340}
            height={510}
            style={{
              objectFit: 'cover',
              borderRadius: 24,
              border: '3px solid rgba(255,255,255,0.12)',
            }}
          />
        ) : null}

        {/* Info */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            justifyContent: 'space-between',
            height: 500,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 18,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                {anime.format || 'ANIME'}
              </span>
              {anime.year ? (
                <span
                  style={{
                    backgroundColor: '#0f172a',
                    color: '#cbd5e1',
                    border: '1px solid rgba(255,255,255,0.15)',
                    padding: '8px 16px',
                    borderRadius: 10,
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {String(anime.year)}
                </span>
              ) : null}
              {anime.rating && anime.rating !== 'N/A' ? (
                <span
                  style={{
                    backgroundColor: 'rgba(234, 179, 8, 0.15)',
                    color: '#facc15',
                    border: '1px solid rgba(234, 179, 8, 0.3)',
                    padding: '8px 16px',
                    borderRadius: 10,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  ★ {anime.rating}
                </span>
              ) : null}
            </div>

            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.1,
                color: '#ffffff',
              }}
            >
              {anime.title.length > 52 ? `${anime.title.slice(0, 52)}...` : anime.title}
            </div>

            {genres.length > 0 && (
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                {genres.map((g) => (
                  <span
                    key={g}
                    style={{
                      backgroundColor: '#1e293b',
                      color: '#93c5fd',
                      padding: '6px 14px',
                      borderRadius: 8,
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              paddingTop: 20,
              fontSize: 22,
              fontWeight: 800,
              color: '#94a3b8',
            }}
          >
            <span>
              ANIME <span style={{ color: '#3b82f6' }}>HOUSE</span>
            </span>
            <span style={{ fontSize: 18, fontWeight: 600 }}>
              Episódios • Guia &amp; Sinopse
            </span>
          </div>
        </div>
      </div>
    ),
    size
  );
}
