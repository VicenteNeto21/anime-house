'use client';

import { useEffect } from 'react';
import ASS from 'assjs';

interface AssSubtitleOverlayProps {
  videoElement: HTMLVideoElement | null;
  containerElement?: HTMLElement | null;
  subtitleUrl?: string;
  subtitleContent?: string;
  enabled?: boolean;
}

/**
 * Renderiza legendas .ass / .ssa (padrão de fansubs) por cima de um <video> HTML5
 * usando ASS.js, preservando fontes, cores e posicionamento em placas.
 */
export default function AssSubtitleOverlay({
  videoElement,
  containerElement,
  subtitleUrl,
  subtitleContent,
  enabled = true,
}: AssSubtitleOverlayProps) {
  useEffect(() => {
    if (!enabled || !videoElement || (!subtitleUrl && !subtitleContent)) return;

    let cancelled = false;
    let assInstance: ASS | null = null;

    const mountAss = async () => {
      try {
        const content = subtitleContent
          ? subtitleContent
          : await fetch(subtitleUrl!).then((res) => (res.ok ? res.text() : ''));

        if (cancelled || !content.trim()) return;

        const targetContainer = containerElement || videoElement.parentElement || undefined;
        assInstance = new ASS(content, videoElement, {
          container: targetContainer,
          resampling: 'video_height',
        });
      } catch (err) {
        console.warn('ASS.js: falha ao carregar legenda .ass/.ssa:', err);
      }
    };

    mountAss();

    return () => {
      cancelled = true;
      assInstance?.destroy();
    };
  }, [videoElement, containerElement, subtitleUrl, subtitleContent, enabled]);

  return null;
}
