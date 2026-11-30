"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Manual AdSense unit with reserved space to avoid layout shift. Clearly
 * labelled; never styled like site buttons or placed next to controls.
 */
export function AdUnit({ client, slot, label, minHeight = 280 }: { client: string; slot: string; label: string; minHeight?: number }) {
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    if (!ref.current || ref.current.dataset.adsbygoogleStatus) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or script not loaded: the reserved space simply stays empty.
    }
  }, []);
  return (
    <aside aria-label={label} className="no-print my-10">
      <p className="mb-1 text-center text-[0.6875rem] uppercase tracking-widest text-muted">{label}</p>
      <div style={{ minHeight }} className="flex items-center justify-center bg-white/60">
        <ins
          ref={ref}
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight }}
          data-ad-client={`ca-${client}`}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
