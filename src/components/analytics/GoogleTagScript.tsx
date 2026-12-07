'use client';

import { useEffect } from 'react';
import Script from 'next/script';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-WWRJBPH4';

export default function GoogleTagScript() {
  useEffect(() => {
    if (!GTM_ID) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
    window.gtag('js', new Date());
  }, []);

  if (!GTM_ID) return null;

  return (
    <Script
      id="google-tag-manager"
      src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`}
      strategy="afterInteractive"
    />
  );
}
