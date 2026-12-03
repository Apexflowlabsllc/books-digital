'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { env } from '@/lib/env';
import { captureReferralCode } from '@/lib/referral';

/* Invisible. Watches navigation for ?ref=APEX-XXXXXX, keeps the code for
 * 30 days (see lib/referral.ts) and records the click with the hub's
 * affiliate program. Mounted in the root layout inside a Suspense boundary
 * (Next requires one around useSearchParams). Renders nothing. */
export function ReferralCapture() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = captureReferralCode(searchParams?.get('ref'));
    if (!code) return;
    /* Fire-and-forget; a failed ping must never affect the page. */
    try {
      fetch(`${env.backendUrl}/api/v1/affiliate/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, path: window.location.pathname }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* ignore */
    }
  }, [searchParams]);

  return null;
}
