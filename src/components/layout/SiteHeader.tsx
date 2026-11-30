import Image from "next/image";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import { activeCategories } from "@/lib/content/articles";
import { visibleProducts } from "@/lib/content/catalog";
import type { Alternates } from "@/lib/seo/metadata";
import { LanguageSwitcher } from "./LanguageSwitcher";

/**
 * Magazine masthead. Only sections with published content are shown, so the
 * navigation never leads to empty pages.
 */
export function SiteHeader({ lang, alternates }: { lang: Lang; alternates: Alternates }) {
  const t = getDictionary(lang);
  const categories = activeCategories(lang);
  const hasArticles = categories.length > 0;
  const hasShop = visibleProducts(lang).some((p) => !p.draft);

  const primary = [
    ...(hasArticles ? [{ href: href(lang, { kind: "hub", key: "latest" }), label: t.navShort.latest, full: t.nav.latest }] : []),
    ...categories.map((k) => ({ href: href(lang, { kind: "category", key: k }), label: t.navShort[k], full: t.nav[k] })),
  ];
  const utility = [
    { href: href(lang, { kind: "hub", key: "tools" }), label: t.navShort.tools, full: t.nav.tools },
    ...(hasShop ? [{ href: href(lang, { kind: "hub", key: "shop" }), label: t.navShort.shop, full: t.nav.shop }] : []),
  ];

  return (
    <header className="no-print border-b border-ink/80 bg-ivory">
      <div className="mx-auto grid max-w-page grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 pb-3 pt-5 md:px-8 md:pt-7">
        <div className="flex items-center">
          <Link href={href(lang, { kind: "page", key: "search" })} className="-ml-2 p-2 hover:text-sage-text" aria-label={t.nav.search}>
            <Search aria-hidden className="size-5" />
          </Link>
        </div>
        <Link href={href(lang, { kind: "home" })} className="flex flex-col items-center">
          <Image
            src={siteConfig.logo.wordmark.src}
            alt={siteConfig.brandName}
            width={siteConfig.logo.wordmark.width}
            height={siteConfig.logo.wordmark.height}
            priority
            className="h-7 w-auto sm:h-9 md:h-11"
          />
          <span className="mt-2 hidden text-[0.6875rem] uppercase tracking-[0.28em] text-muted sm:block">{siteConfig.descriptor[lang]}</span>
        </Link>
        <div className="flex items-center justify-end gap-1">
          <LanguageSwitcher lang={lang} alternates={alternates} />
          <details className="group relative lg:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center p-2 [&::-webkit-details-marker]:hidden" aria-label={t.a11y.openMenu}>
              <Menu aria-hidden className="size-6" />
            </summary>
            <nav aria-label={t.a11y.mainNav} className="absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2.5rem))] border border-border bg-white p-4 shadow-sm">
              <ul className="space-y-1">
                {primary.map((i) => (
                  <li key={i.href}><Link className="block py-2" href={i.href}>{i.full}</Link></li>
                ))}
                {utility.map((i, n) => (
                  <li key={i.href} className={n === 0 ? "mt-2 border-t border-border pt-2" : ""}>
                    <Link className="block py-2 font-medium" href={i.href}>{i.full}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
      <nav aria-label={t.a11y.mainNav} className="hidden border-t border-border lg:block">
        <ul className="mx-auto flex max-w-page flex-wrap items-center justify-center gap-x-6 gap-y-1 px-8 py-3 text-[0.8125rem] uppercase tracking-[0.12em]">
          {primary.map((i) => (
            <li key={i.href}><Link className="py-1 hover:text-sage-text" href={i.href} title={i.full}>{i.label}</Link></li>
          ))}
          {primary.length > 0 && <li aria-hidden className="h-4 w-px bg-border" />}
          {utility.map((i) => (
            <li key={i.href}><Link className="py-1 font-semibold hover:text-sage-text" href={i.href} title={i.full}>{i.label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
