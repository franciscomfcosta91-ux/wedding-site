import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary, interpolate } from "@/i18n";
import { href } from "@/i18n/routes";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RichText } from "@/components/article/RichText";
import type { Product } from "@/lib/content/catalog";

function checkoutUrl(url: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function ProductView({ lang, product }: { lang: Lang; product: Product }) {
  const t = getDictionary(lang);
  const buy = checkoutUrl(product.checkoutUrl);
  return (
    <article className="mx-auto max-w-content px-5 py-14 md:py-20">
      <Breadcrumbs lang={lang} items={[
        { label: siteConfig.brandName, href: href(lang, { kind: "home" }) },
        { label: t.nav.shop, href: href(lang, { kind: "hub", key: "shop" }) },
        { label: product.title, href: href(lang, { kind: "product", slug: product.slug }) },
      ]} />
      <h1 className="mt-8 text-display-lg">{product.title}</h1>
      <p className="mt-4 text-lg text-muted">{product.excerpt}</p>
      <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-border py-5">
        {product.priceLabel && <p className="font-display text-2xl">{product.priceLabel}</p>}
        {product.fileFormat && <p className="text-sm text-muted">{product.fileFormat}</p>}
        {buy && (
          <a href={buy} rel="noopener" target="_blank" className="btn btn-primary ml-auto">
            {interpolate(t.shop.buy, { provider: siteConfig.checkout.providerLabel })}
            <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">({t.common.externalLink})</span>
          </a>
        )}
      </div>
      <div className="mt-10"><RichText doc={product.description} lang={lang} /></div>
      <p className="mt-10 text-sm"><Link className="link" href={href(lang, { kind: "page", key: "digitalProductsInfo" })}>{t.pages.digitalProductsInfo}</Link></p>
    </article>
  );
}
