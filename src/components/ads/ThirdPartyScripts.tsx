import Script from "next/script";
import { getSiteSettings } from "@/lib/settings/get";
import { adsAllowedOn, type AdPageType } from "@/lib/settings/schema";
import type { Lang } from "@/i18n/config";

export interface AdContext {
  pageType: AdPageType;
  path: string;
  toolKey?: string;
  articleAdsDisabled?: boolean;
}

/** Regions where consent is required before ad/analytics storage (EEA, UK, Switzerland). */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU",
  "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH",
];

/**
 * Consent-aware loading of Google advertising and analytics.
 * - Nothing is loaded unless the administrator configured it.
 * - Google Consent Mode v2 defaults to "denied" in regulated regions until
 *   the CMP (Google Privacy & messaging, configured in AdSense) records a choice.
 * - AdSense loads only on pages where ads are allowed.
 */
export async function ThirdPartyScripts({ ad, lang }: { ad: AdContext | null; lang: Lang }) {
  const s = await getSiteSettings();
  const loadAds = ad !== null && adsAllowedOn(s, ad) && (s.ads.autoAds || Object.values(s.ads.placements).some(Boolean));
  const ga = s.analytics.ga4Id;
  if (!loadAds && !ga) return null;

  const consentDefaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);`;

  return (
    <>
      {/* Inline so it runs during HTML parsing, before any Google tag loads. */}
      <script id="consent-defaults" dangerouslySetInnerHTML={{ __html: consentDefaults }} />
      {loadAds && (
        <Script
          id="adsense"
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${s.ads.publisherId}`}
        />
      )}
      {ga && (
        <>
          <Script id="ga4-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />
          <Script id="ga4" strategy="afterInteractive">
            {`gtag('js',new Date());gtag('config',${JSON.stringify(ga)},{anonymize_ip:true,send_page_view:true,content_group:${JSON.stringify(ad?.pageType ?? "other")},language:${JSON.stringify(lang)}});`}
          </Script>
        </>
      )}
    </>
  );
}
