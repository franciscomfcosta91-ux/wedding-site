import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { formatCurrency, getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { getProducts } from "@/lib/content/catalog";

export async function ShopHubView({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  const products = await getProducts(lang);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: t.nav.shop, href: href(lang, { kind: "hub", key: "shop" }) }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-display-xl">{t.shop.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t.shop.intro}</p>
      </header>
      {products.length === 0 ? (
        <p className="mt-14 text-muted">{t.shop.empty}</p>
      ) : (
        <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <Link href={href(lang, { kind: "product", slug: p.slug })} className="group block">
                <h2 className="text-2xl group-hover:text-olive-text">{p.title}</h2>
                <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
                {p.suggestedPrice !== null && p.currency && <p className="mt-2 text-sm font-medium">{formatCurrency(lang, p.suggestedPrice, p.currency, p.suggestedPrice % 1 ? 2 : 0)}</p>}
                {p.category && <p className="mt-1 text-xs text-muted">{t.shop.categories[p.category]}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-10 text-sm"><Link className="link" href={href(lang, { kind: "page", key: "digitalProductsInfo" })}>{t.pages.digitalProductsInfo}</Link></p>
    </div>
  );
}
