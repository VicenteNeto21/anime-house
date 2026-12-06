import { NextResponse } from 'next/server';

const FALLBACK_TRACKERS = [
  'wss://tracker.openwebtorrent.com:443',
  'wss://tracker.webtorrent.dev:443',
  'wss://open.ftorrent.com:443',
  'udp://tracker.opentrackr.org:1337/announce',
  'udp://open.stealth.si:80/announce',
  'udp://tracker.torrent.eu.org:451/announce',
  'udp://open.demonii.com:1337/announce',
  'udp://open.tracker.cl:1337/announce',
  'http://nyaa.tracker.wf:7777/announce',
  'http://tracker.mywaifu.best:6969/announce',
  'udp://tracker.qu.ax:6969/announce',
  'udp://tracker-udp.gbitt.info:80/announce',
  'udp://tracker.corpscorp.online:80/announce',
  'udp://tracker.bittor.pw:1337/announce',
  'udp://tracker2.dler.org:80/announce',
  'http://tracker.dler.org:6969/announce',
  'http://tracker.dler.com:6969/announce',
  'udp://tracker.nyaa.vc:6969/announce',
  'udp://explodie.org:6969/announce',
  'http://tracker.renfei.net:8080/announce',
  'https://tracker.aburaya.live:443/announce',
  'https://tracker.nekomi.cn:443/announce',
  'https://004430.xyz:443/announce',
  'https://tracker.7471.top:443/announce',
  'https://tr.nyacat.pw:443/announce',
];

const TRACKER_SOURCES = [
  'https://raw.githubusercontent.com/ngosang/trackerslist/master/trackers_all_ws.txt',
  'https://raw.githubusercontent.com/ngosang/trackerslist/master/trackers_best.txt',
  'https://raw.githubusercontent.com/ngosang/trackerslist/master/trackers_all_https.txt',
  'https://raw.githubusercontent.com/ngosang/trackerslist/master/trackers_all_http.txt',
  'https://raw.githubusercontent.com/XIU2/TrackersListCollection/master/best.txt',
];

function scoreTracker(url: string): number {
  const lower = url.toLowerCase();
  let score = 0;

  // Prioridade máxima para WebSocket WebRTC (conexão direta no navegador)
  if (lower.startsWith('wss://')) score += 100;
  else if (lower.startsWith('udp://')) score += 60;
  else if (lower.startsWith('https://')) score += 50;
  else if (lower.startsWith('http://')) score += 40;

  // Bônus para trackers especializados em anime / alta disponibilidade
  if (
    lower.includes('nyaa.tracker.wf') ||
    lower.includes('mywaifu.best') ||
    lower.includes('opentrackr') ||
    lower.includes('demonii') ||
    lower.includes('torrent.eu.org') ||
    lower.includes('openwebtorrent')
  ) {
    score += 25;
  }

  return score;
}

function trackerKey(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.protocol}//${parsed.hostname}:${parsed.port || ''}`.toLowerCase();
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const responses = await Promise.allSettled(
      TRACKER_SOURCES.map((src) =>
        fetch(src, {
          signal: AbortSignal.timeout(4000),
          next: { revalidate: 21600 },
        }).then((r) => (r.ok ? r.text() : ''))
      )
    );

    const rawList: string[] = [];
    for (const res of responses) {
      if (res.status === 'fulfilled' && res.value) {
        const lines = res.value
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => /^(wss?|udp|https?):\/\//i.test(l));
        rawList.push(...lines);
      }
    }

    const deduped = new Map<string, string>();
    for (const url of [...FALLBACK_TRACKERS, ...rawList]) {
      const key = trackerKey(url);
      if (key && !deduped.has(key)) {
        deduped.set(key, url);
      }
    }

    const ranked = Array.from(deduped.values())
      .sort((a, b) => scoreTracker(b) - scoreTracker(a))
      .slice(0, 90);

    return NextResponse.json(
      { trackers: ranked, count: ranked.length },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=3600',
        },
      }
    );
  } catch {
    return NextResponse.json({ trackers: FALLBACK_TRACKERS, count: FALLBACK_TRACKERS.length });
  }
}
