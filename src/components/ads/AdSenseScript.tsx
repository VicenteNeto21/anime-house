'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { ADSENSE_CLIENT_ID } from '@/lib/adsense';

type ConsentStatus = 'accepted' | 'rejected';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    adsbygoogle?: Record<string, unknown>[];
  }
}

function getConsentPayload(status: ConsentStatus) {
  const granted = status === 'accepted' ? 'granted' : 'denied';
  return {
    ad_storage: granted,
    ad_user_data: granted,
    ad_personalization: granted,
    analytics_storage: granted,
  };
}

export default function AdSenseScript() {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };

    const savedConsent = localStorage.getItem('ah_cookie_consent') as ConsentStatus | null;
    const initialStatus: ConsentStatus = savedConsent === 'accepted' ? 'accepted' : 'rejected';

    window.gtag('consent', 'default', {
      ...getConsentPayload(initialStatus),
      wait_for_update: 500,
    });

    const handleConsentChange = (event: Event) => {
      const customEvent = event as CustomEvent<ConsentStatus>;
      const nextStatus = customEvent.detail === 'accepted' ? 'accepted' : 'rejected';
      window.gtag?.('consent', 'update', getConsentPayload(nextStatus));
    };

    window.addEventListener('ah:cookie-consent-updated', handleConsentChange);
    return () => {
      window.removeEventListener('ah:cookie-consent-updated', handleConsentChange);
    };
  }, []);

  if (!ADSENSE_CLIENT_ID) return null;

  return (
    <Script
      id="google-adsense-script"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      strategy="lazyOnload"
      crossOrigin="anonymous"
    />
  );
}
