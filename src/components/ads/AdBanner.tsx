'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ADSENSE_CLIENT_ID, isValidAdSlot } from '@/lib/adsense';

interface AdBannerProps {
  slot?: string;
  format?: 'auto' | 'horizontal' | 'rectangle' | 'vertical' | 'fluid';
  layout?: string;
  className?: string;
  fullWidthResponsive?: boolean;
}

type AdStatus = 'idle' | 'loading' | 'filled' | 'collapsed';

function AdBannerInner({
  slot,
  format,
  layout,
  className,
  fullWidthResponsive,
}: Required<Pick<AdBannerProps, 'format' | 'className' | 'fullWidthResponsive'>> & {
  slot: string;
  layout?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [status, setStatus] = useState<AdStatus>('idle');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !pushedRef.current) {
          setStatus('loading');
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status !== 'loading' || pushedRef.current) return;

    const ins = insRef.current;
    if (!ins) return;

    pushedRef.current = true;

    const mutationObserver = new MutationObserver(() => {
      const adStatus = ins.getAttribute('data-ad-status');
      if (adStatus === 'filled') {
        setStatus('filled');
      } else if (adStatus === 'unfilled') {
        setStatus('collapsed');
      }
    });

    mutationObserver.observe(ins, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    });

    const fallbackTimer = window.setTimeout(() => {
      if (ins.getAttribute('data-ad-status') !== 'filled') {
        setStatus('collapsed');
      }
    }, 6000);

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      queueMicrotask(() => setStatus('collapsed'));
    }

    return () => {
      mutationObserver.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [status]);

  if (status === 'collapsed') {
    return null;
  }

  const reservedMinHeight =
    format === 'rectangle' ? 'min-h-[250px]' : format === 'vertical' ? 'min-h-[600px]' : 'min-h-[100px]';

  return (
    <aside
      ref={containerRef}
      aria-label="Publicidade"
      className={`w-full overflow-hidden transition-opacity duration-300 my-6 ${reservedMinHeight} ${
        status === 'filled' ? 'opacity-100' : 'opacity-70 bg-slate-900/20 rounded-xl'
      } ${className}`}
    >
      {status === 'filled' && (
        <span className="block text-center text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1.5 select-none">
          Publicidade
        </span>
      )}
      <div className="flex justify-center w-full">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full text-center"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
          {...(layout ? { 'data-ad-layout': layout } : {})}
        />
      </div>
    </aside>
  );
}

export default function AdBanner({
  slot,
  format = 'auto',
  layout,
  className = '',
  fullWidthResponsive = true,
}: AdBannerProps) {
  const pathname = usePathname();

  if (!isValidAdSlot(slot)) {
    return null;
  }

  return (
    <AdBannerInner
      key={`${pathname}-${slot.trim()}`}
      slot={slot.trim()}
      format={format}
      layout={layout}
      className={className}
      fullWidthResponsive={fullWidthResponsive}
    />
  );
}
