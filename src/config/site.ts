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
  /** Temporary development brand. Replace before launch. */
  brandName: "Atelier Nupcial DEV",
  isTemporaryBrand: true,
  tagline: {
    pt: "Revista de casamentos e ferramentas de planeamento gratuitas",
    en: "Wedding magazine and free planning tools",
  } satisfies LocalizedText,
  editorialDescription: {
    pt:
      "Guias práticos, custos transparentes, inspiração e ferramentas gratuitas para planear um casamento em Portugal e no estrangeiro.",
    en: "Practical guides, transparent costs, inspiration and free tools for planning a wedding in Portugal and beyond.",
  } satisfies LocalizedText,
  /** Canonical origin without trailing slash. */
  siteUrl: (env("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
  logo: { src: "/brand/logo.svg", width: 160, height: 40 },
  favicon: "/favicon.ico",
  contactEmail: env("NEXT_PUBLIC_CONTACT_EMAIL"),
  publisher: {
    /** Legal entity details must be supplied by the owner. Never invent them. */
    name: env("NEXT_PUBLIC_PUBLISHER_NAME"),
    legalName: env("NEXT_PUBLIC_PUBLISHER_LEGAL_NAME"),
    country: "PT",
  },
  author: {
    /** Real author information must be supplied by the owner. */
    name: env("NEXT_PUBLIC_AUTHOR_NAME"),
    slug: "editor",
  },
  social: {
    instagram: env("NEXT_PUBLIC_SOCIAL_INSTAGRAM"),
    pinterest: env("NEXT_PUBLIC_SOCIAL_PINTEREST"),
    facebook: env("NEXT_PUBLIC_SOCIAL_FACEBOOK"),
    youtube: env("NEXT_PUBLIC_SOCIAL_YOUTUBE"),
  },
  defaultCurrency: "EUR",
  supportedCurrencies: ["EUR", "GBP", "USD"] as const,
  analytics: {
    /** Plausible/GA etc. Not loaded unless configured and consented. */
    gaMeasurementId: env("NEXT_PUBLIC_GA_MEASUREMENT_ID"),
  },
  verification: {
    google: env("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION"),
    bing: env("NEXT_PUBLIC_BING_SITE_VERIFICATION"),
  },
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
