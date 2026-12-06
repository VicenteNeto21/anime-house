'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sanitizeMagnetUri } from '@/lib/security/magnet';

// Lista base instantânea (WSS WebRTC + Top UDP/HTTP/Anime) usada antes da resposta de /api/trackers
const INITIAL_TRACKERS = [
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
  'udp://tracker.startwork.cv:1337/announce',
  'udp://tracker.tryhackx.org:6969/announce',
  'udp://tracker2.dler.org:80/announce',
  'udp://tracker.ducks.party:1984/announce',
  'http://tracker.dler.org:6969/announce',
  'http://tracker.dler.com:6969/announce',
  'udp://tracker.nyaa.vc:6969/announce',
  'udp://explodie.org:6969/announce',
  'http://tracker.renfei.net:8080/announce',
  'udp://tracker.gmi.gd:6969/announce',
  'udp://tracker.t-rb.org:6969/announce',
  'https://tracker.aburaya.live:443/announce',
  'https://tracker.nekomi.cn:443/announce',
  'https://004430.xyz:443/announce',
  'https://tracker.7471.top:443/announce',
  'https://tr.nyacat.pw:443/announce',
];

const MAX_MAGNET_URL_LENGTH = 12000;

function enhanceMagnetWithTrackers(magnetUrl: string, trackers: string[]): string {
  let enhancedMagnet = magnetUrl;
  const lowerMagnet = magnetUrl.toLowerCase();

  for (const tracker of trackers) {
    let host = '';
    try {
      host = new URL(tracker).hostname.toLowerCase();
    } catch {
      continue;
    }

    if (host && lowerMagnet.includes(host)) continue;

    const param = `&tr=${encodeURIComponent(tracker)}`;
    if (enhancedMagnet.length + param.length > MAX_MAGNET_URL_LENGTH) break;
    enhancedMagnet += param;
  }

  return enhancedMagnet;
}

interface WebtorPlayerProps {
  magnet: string;
  poster?: string;
  title?: string;
}

export default function WebtorPlayer({ magnet, poster, title }: WebtorPlayerProps) {
  const [activeUrl, setActiveUrl] = useState<string>('');
  const hasLoadedBeforeRef = useRef(false);

  const { data: liveTrackers = INITIAL_TRACKERS } = useQuery<string[]>({
    queryKey: ['live-trackers'],
    initialData: INITIAL_TRACKERS,
    staleTime: 6 * 60 * 60 * 1000,
    queryFn: async () => {
      const res = await fetch('/api/trackers');
      if (!res.ok) return INITIAL_TRACKERS;
      const json = (await res.json()) as { trackers?: string[] };
      return Array.isArray(json.trackers) && json.trackers.length > 0
        ? json.trackers
        : INITIAL_TRACKERS;
    },
  });

  useEffect(() => {
    const cleanMagnet = sanitizeMagnetUri(magnet);
    if (!cleanMagnet) {
      setActiveUrl('');
      return;
    }

    const buildWebtorUrl = () => {
      const enhancedMagnet = enhanceMagnetWithTrackers(cleanMagnet, liveTrackers);
      try {
        sessionStorage.setItem('ah_webtor_magnet', enhancedMagnet);
      } catch {
        // Fallback caso sessionStorage esteja indisponível
      }
      const url = new URL('/webtor.html', window.location.origin);
      url.searchParams.set('v', String(Date.now()));
      url.searchParams.set('title', title || 'Anime House');
      if (poster && /^https:\/\//i.test(poster)) {
        url.searchParams.set('poster', poster);
      }
      return url.toString();
    };

    if (!hasLoadedBeforeRef.current) {
      hasLoadedBeforeRef.current = true;
      setActiveUrl(buildWebtorUrl());
      return;
    }

    // Ao trocar de torrent, limpa o iframe antes para encerrar WebRTCs anteriores
    setActiveUrl('about:blank');
    const timer = setTimeout(() => {
      setActiveUrl(buildWebtorUrl());
    }, 350);

    return () => clearTimeout(timer);
  }, [magnet, poster, title, liveTrackers]);

  return (
    <div className="absolute inset-0 w-full h-full bg-black relative">
      {/* O Iframe NUNCA sai do DOM para evitar crash do Chromium */}
      <iframe
        src={activeUrl}
        className="w-full h-full border-0 outline-none"
        referrerPolicy="origin"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />

      {(!activeUrl || activeUrl === 'about:blank') && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
            <div className="text-blue-500 font-bold text-sm tracking-widest uppercase animate-pulse">
              Conectando Rede Torrent...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
