/**
 * Typed JSON-LD builders. Every value must come from visible page content:
 * no ratings, reviews, availability or prices are ever invented.
 */
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/content/catalog";

export function productJsonLd(p: Product, url: string, checkoutUrl: string): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.metaDescription ?? p.excerpt,
    url,
    image: p.cover ? [p.cover.url] : undefined,
    brand: { "@type": "Brand", name: siteConfig.brandName },
  };
  // Offer only with a real price, currency and a validated checkout URL.
  if (p.suggestedPrice !== null && p.currency) {
    data.offers = {
      "@type": "Offer",
      price: p.suggestedPrice.toFixed(2),
      priceCurrency: p.currency,
      url: checkoutUrl,
    };
  }
  return data;
}
