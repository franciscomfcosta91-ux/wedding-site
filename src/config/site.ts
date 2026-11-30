/**
 * Centralized site configuration.
 *
 * Every brand-specific value lives here so the entire website can be
 * rebranded without editing individual pages. Identifiers that differ per
 * environment (analytics, AdSense, verification) are read from public
 * environment variables and are optional: when absent, the related feature
 * is simply not rendered.
 *
 * IMPORTANT: The brand below is a clearly identifiable temporary development
 * brand. Replace it once the owner selects the final brand. No claim is made
 * that any domain or trademark is available.
 */
import type { Lang } from "@/i18n/config";

export type LocalizedText = Record<Lang, string>;

export type AffiliateProviderId = "amazon" | "booking" | (string & {});

export interface AffiliateProviderConfig {
  id: AffiliateProviderId;
  label: string;
  /** Localized call-to-action label shown on affiliate buttons. */
  ctaLabel: LocalizedText;
  /** Mandatory disclosure text. Must be confirmed against the program terms before launch. */
  disclosure: LocalizedText;
  /** Hostnames accepted for affiliate URLs of this provider. */
  allowedHosts: string[];
}

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export const siteConfig = {
  brandName: "Ivory Gazette",
  isTemporaryBrand: false,
  /** Primary tagline. */
  tagline: {
    pt: "Tudo o que merece ser celebrado.",
    en: "Everything worth celebrating.",
  } satisfies LocalizedText,
  /** Secondary brand descriptor (masthead, footer). */
  descriptor: {
    pt: "Casamentos. Moda. Cultura. Lifestyle.",
    en: "Weddings. Style. Culture. Lifestyle.",
  } satisfies LocalizedText,
  /** Short description for metadata (≤ 160 chars). */
  editorialDescription: {
    pt: "Revista digital independente sobre casamentos, moda, tendências, celebridades, decoração, viagens e celebrações — com guias e ferramentas gratuitas.",
    en: "An independent digital magazine on weddings, bridal fashion, celebrity celebrations, design, travel and modern romance — with guides and free tools.",
  } satisfies LocalizedText,
  /** Institutional description (About page, editorial profile). */
  institutionalDescription: {
    pt: "A Ivory Gazette é uma revista digital independente dedicada ao universo dos casamentos, moda, tendências, celebridades, decoração, viagens e celebrações. Entre histórias inspiradoras, tendências contemporâneas, guias de planeamento e ferramentas práticas, a Ivory Gazette reúne ideias e conhecimento sobre tudo o que merece ser celebrado.",
    en: "Ivory Gazette is an independent digital magazine exploring the world of weddings, bridal fashion, celebrity celebrations, design, travel and modern romance. From inspiring celebrations and emerging trends to practical planning guides and useful tools, Ivory Gazette brings together the stories, ideas and knowledge behind everything worth celebrating.",
  } satisfies LocalizedText,
  /**
   * Canonical origin without trailing slash, from NEXT_PUBLIC_SITE_URL.
   * Production: https://ivorygazette.com (set in Vercel → Environment Variables).
   */
  siteUrl: (env("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
  logo: {
    wordmark: { src: "/brand/wordmark.svg", width: 394, height: 52 },
    wordmarkLight: { src: "/brand/wordmark-light.svg", width: 394, height: 52 },
    stacked: { src: "/brand/wordmark-stacked.svg", width: 200, height: 76 },
    monogram: { src: "/brand/monogram.svg", width: 512, height: 512 },
    /** Default social sharing image (1200×630). */
    ogImage: { src: "/brand/og-default.png", width: 1200, height: 630 },
  },
  favicon: "/favicon.ico",
  /**
   * Search-engine indexing switch. Until the public launch the site is an
   * evaluation environment: every page is noindex and every response carries
   * `X-Robots-Tag: noindex` (crawling stays allowed so crawlers can read
   * these directives). Set
   * NEXT_PUBLIC_SITE_INDEXABLE=true in Vercel (Production) only at launch.
   */
  indexable: env("NEXT_PUBLIC_SITE_INDEXABLE") === "true",
  /** Institutional contact (no personal address). */
  contactEmail: env("NEXT_PUBLIC_CONTACT_EMAIL") ?? "hello@ivorygazette.com",
  /**
   * Publisher shown in structured data: the publication itself (an
   * Organization). The legal operator (company/person legally responsible)
   * is configured separately in src/config/settings.ts → legal and is never
   * invented.
   */
  publisher: {
    name: "Ivory Gazette",
    country: "PT",
  },
  /**
   * Institutional authorship: articles are signed by the editorial desk, never
   * by a named individual. Do not invent journalists or contributors.
   */
  institutionalAuthor: {
    slug: "redacao",
    name: { pt: "Redação Ivory Gazette", en: "Ivory Gazette Editorial" } satisfies LocalizedText,
  },
  social: {
    instagram: env("NEXT_PUBLIC_SOCIAL_INSTAGRAM"),
    pinterest: env("NEXT_PUBLIC_SOCIAL_PINTEREST"),
    facebook: env("NEXT_PUBLIC_SOCIAL_FACEBOOK"),
    youtube: env("NEXT_PUBLIC_SOCIAL_YOUTUBE"),
  },
  defaultCurrency: "EUR",
  supportedCurrencies: ["EUR", "GBP", "USD"] as const,
  adsense: {
    publisherId: env("NEXT_PUBLIC_ADSENSE_PUBLISHER_ID"),
  },
  affiliates: {
    providers: [
      {
        id: "amazon",
        label: "Amazon",
        ctaLabel: { pt: "Consultar na Amazon", en: "View on Amazon" },
        // Placeholder wording. The owner must replace it with the exact
        // mandatory statement required by the specific Amazon programme joined.
        disclosure: {
          pt:
            "Enquanto Associado da Amazon, recebemos por compras qualificadas.",
          en: "As an Amazon Associate we earn from qualifying purchases.",
        },
        allowedHosts: [
          "amazon.es",
          "www.amazon.es",
          "amazon.co.uk",
          "www.amazon.co.uk",
          "amazon.com",
          "www.amazon.com",
          "amazon.de",
          "www.amazon.de",
          "amazon.fr",
          "www.amazon.fr",
          "amzn.to",
        ],
      },
      {
        id: "booking",
        label: "Booking.com",
        ctaLabel: { pt: "Ver no Booking.com", en: "View on Booking.com" },
        disclosure: {
          pt:
            "Podemos receber uma comissão se fizer uma reserva através deste link, sem custo adicional para si.",
          en: "We may earn a commission if you book through this link, at no extra cost to you.",
        },
        allowedHosts: ["booking.com", "www.booking.com"],
      },
    ] satisfies AffiliateProviderConfig[],
  },
  checkout: {
    /** External checkout provider for digital products (e.g. Gumroad). */
    providerLabel: env("NEXT_PUBLIC_CHECKOUT_PROVIDER_LABEL") ?? "Gumroad",
    allowedHosts: ["gumroad.com", "www.gumroad.com"],
    /** Gumroad product pages live on <creator>.gumroad.com. */
    allowedHostSuffixes: [".gumroad.com"],
  },
} as const;

export type SiteConfig = typeof siteConfig;

export function getAffiliateProvider(id: string): AffiliateProviderConfig | undefined {
  return siteConfig.affiliates.providers.find((p) => p.id === id);
}
