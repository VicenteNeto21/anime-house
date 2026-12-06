'use client';

import { useMemo, useRef, useState } from 'react';
import {
  MediaPlayer,
  MediaProvider,
  Poster,
  Controls,
  PlayButton,
  MuteButton,
  TimeSlider,
  Time,
  PIPButton,
  FullscreenButton,
  Track,
  useMediaState,
  type MediaPlayerInstance,
} from '@vidstack/react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, PictureInPicture2 } from 'lucide-react';
import type { SkipTime } from '@/lib/aniskip';
import AssSubtitleOverlay from './AssSubtitleOverlay';

export interface VidstackPlayerProps {
  url: string;
  title?: string;
  poster?: string;
  onEnded?: () => void;
  aniskip?: SkipTime[];
  assSubtitleUrl?: string;
  autoPlay?: boolean;
  className?: string;
}

function buildAniSkipChaptersVtt(aniskip: SkipTime[] = []): string {
  if (aniskip.length === 0) return '';
  const toVttTime = (sec: number) => {
    const total = Math.max(0, sec);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = (total % 60).toFixed(3).padStart(6, '0');
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${secs}`;
  };

  const cues = aniskip
    .map((item, idx) => {
      const label = item.skipType === 'op' ? 'Abertura (OP)' : 'Encerramento (ED)';
      return `${idx + 1}\n${toVttTime(item.interval.startTime)} --> ${toVttTime(item.interval.endTime)}\n${label}`;
    })
    .join('\n\n');

  return `WEBVTT\n\n${cues}`;
}

function VidstackControlsOverlay() {
  const isPaused = useMediaState('paused');
  const isMuted = useMediaState('muted');
  const isFullscreen = useMediaState('fullscreen');

  return (
    <Controls.Root className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-200 data-[visible]:opacity-100">
      <Controls.Group className="pointer-events-auto flex flex-col gap-2 px-4 pb-3">
        <TimeSlider.Root className="group relative flex h-5 w-full cursor-pointer items-center touch-none select-none">
          <TimeSlider.Track className="relative h-1 w-full rounded-full bg-white/25 overflow-hidden">
            <TimeSlider.TrackFill className="absolute h-full bg-blue-500 rounded-full" />
            <TimeSlider.Progress className="absolute h-full bg-white/35 rounded-full" />
          </TimeSlider.Track>
          <TimeSlider.Thumb className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity" />
        </TimeSlider.Root>

        <div className="flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3">
            <PlayButton className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            </PlayButton>
            <MuteButton className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </MuteButton>
            <div className="flex items-center gap-1 text-xs font-mono text-slate-200">
              <Time type="current" />
              <span className="text-slate-500">/</span>
              <Time type="duration" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <PIPButton className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <PictureInPicture2 className="w-4 h-4" />
            </PIPButton>
            <FullscreenButton className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </FullscreenButton>
          </div>
        </div>
      </Controls.Group>
    </Controls.Root>
  );
}

/**
 * Player acessível baseado em @vidstack/react com suporte a capítulos AniSkip,
 * Picture-in-Picture e renderização de legendas .ass/.ssa via ASS.js.
 */
export default function VidstackPlayer({
  url,
  title,
  poster,
  onEnded,
  aniskip = [],
  assSubtitleUrl,
  autoPlay = false,
  className = '',
}: VidstackPlayerProps) {
  const playerRef = useRef<MediaPlayerInstance>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  const chaptersVtt = useMemo(() => buildAniSkipChaptersVtt(aniskip), [aniskip]);

  return (
    <div ref={containerRef} className={`relative w-full h-full bg-black ${className}`}>
      <MediaPlayer
        ref={playerRef}
        src={url}
        title={title}
        autoPlay={autoPlay}
        playsInline
        crossOrigin
        onEnded={onEnded}
        onProviderChange={(provider) => {
          if (provider && 'video' in provider && provider.video instanceof HTMLVideoElement) {
            setVideoEl(provider.video);
          }
        }}
        className="w-full h-full"
      >
        <MediaProvider className="w-full h-full">
          {poster && (
            <Poster
              src={poster}
              alt={title || 'Anime Poster'}
              className="absolute inset-0 w-full h-full object-cover opacity-0 data-[visible]:opacity-100 transition-opacity"
            />
          )}
          {chaptersVtt && (
            <Track
              content={chaptersVtt}
              type="vtt"
              kind="chapters"
              label="AniSkip"
              lang="pt-BR"
              default
            />
          )}
        </MediaProvider>
        <VidstackControlsOverlay />
      </MediaPlayer>

      <AssSubtitleOverlay
        videoElement={videoEl}
        containerElement={containerRef.current}
        subtitleUrl={assSubtitleUrl}
      />
    </div>
  );
}
