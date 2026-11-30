import type { ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import type { Alternates } from "@/lib/seo/metadata";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { ThirdPartyScripts, type AdContext } from "@/components/ads/ThirdPartyScripts";

/**
 * Page chrome. Each page passes its own published translations so the
 * language switcher links to the equivalent page, not just the homepage.
 */
export function PageShell({
  lang,
  alternates,
  children,
  ad = null,
}: {
  lang: Lang;
  alternates: Alternates;
  children: ReactNode;
  /** Advertising context; `null` (default) means no ads on this page. */
  ad?: AdContext | null;
}) {
  const t = getDictionary(lang);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">
        {t.a11y.skipToContent}
      </a>
      <SiteHeader lang={lang} alternates={alternates} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter lang={lang} />
      <ThirdPartyScripts ad={ad} lang={lang} />
    </>
  );
}
