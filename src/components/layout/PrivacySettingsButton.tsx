"use client";

declare global {
  interface Window {
    googlefc?: { callbackQueue: Array<() => void>; showRevocationMessage: () => void };
  }
}

/** Lets visitors reopen the consent choices (withdraw or change consent). */
export function PrivacySettingsButton({ label, fallbackHref }: { label: string; fallbackHref: string }) {
  return (
    <button
      type="button"
      className="hover:text-olive-text"
      onClick={() => {
        if (window.googlefc) {
          window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
          window.googlefc.callbackQueue.push(() => window.googlefc!.showRevocationMessage());
        } else {
          window.location.href = fallbackHref;
        }
      }}
    >
      {label}
    </button>
  );
}
