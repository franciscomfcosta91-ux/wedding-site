import Link from "next/link";
import { ChevronDown, Menu, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, type CategoryKey } from "@/i18n/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";
import type { Alternates } from "@/lib/seo/metadata";

const groups: Array<{ labelKey: "more" | "destinations"; items: CategoryKey[] }> = [
  { labelKey: "more", items: ["inspiration", "fashion", "food"] },
  { labelKey: "destinations", items: ["venues", "honeymoon"] },
];

export function SiteHeader({ lang, alternates }: { lang: Lang; alternates: Alternates }) {
  const t = getDictionary(lang);
  const linkClass = "py-2 text-[0.9375rem] hover:text-olive-text transition-colors";

  return (
    <header className="no-print border-b border-border bg-ivory/95 sticky top-0 z-40 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-page items-center justify-between gap-6 px-5 py-4 md:px-8">
        <Link href={href(lang, { kind: "home" })} className="flex items-baseline gap-2">
          <span className="font-display text-2xl leading-none tracking-tight md:text-[1.7rem]">{siteConfig.brandName}</span>
          <span className="sr-only">— {siteConfig.tagline[lang]}</span>
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-7">
            <li><Link className={linkClass} href={href(lang, { kind: "category", key: "planning" })}>{t.nav.planning}</Link></li>
            <li><Link className={linkClass} href={href(lang, { kind: "category", key: "costs" })}>{t.nav.costs}</Link></li>
            {groups.map((g) => (
              <li key={g.labelKey} className="relative">
                <details className="group">
                  <summary className={`${linkClass} flex cursor-pointer list-none items-center gap-1 [&::-webkit-details-marker]:hidden`}>
                    {t.nav[g.labelKey]}
                    <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="absolute left-0 top-full mt-2 min-w-60 border border-border bg-white p-2 shadow-sm">
                    {g.items.map((k) => (
                      <li key={k}>
                        <Link className="block px-3 py-2 text-[0.9375rem] hover:bg-ivory" href={href(lang, { kind: "category", key: k })}>
                          {t.nav[k]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
            <li><Link className={linkClass} href={href(lang, { kind: "hub", key: "tools" })}>{t.nav.tools}</Link></li>
            <li><Link className={linkClass} href={href(lang, { kind: "hub", key: "shop" })}>{t.nav.shop}</Link></li>
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <Link href={href(lang, { kind: "page", key: "search" })} className="p-2 hover:text-olive-text" aria-label={t.nav.search}>
            <Search aria-hidden className="size-5" />
          </Link>
          <LanguageSwitcher lang={lang} alternates={alternates} />
          <details className="group relative lg:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 p-2 [&::-webkit-details-marker]:hidden" aria-label={t.a11y.openMenu}>
              <Menu aria-hidden className="size-6" />
            </summary>
            <nav aria-label={t.a11y.mainNav} className="absolute right-0 top-full mt-3 w-[min(20rem,calc(100vw-2.5rem))] border border-border bg-white p-4 shadow-sm">
              <ul className="space-y-1">
                {(["planning", "costs", "inspiration", "fashion", "food", "venues", "honeymoon"] as const).map((k) => (
                  <li key={k}>
                    <Link className="block py-2" href={href(lang, { kind: "category", key: k })}>{t.nav[k]}</Link>
                  </li>
                ))}
                <li className="border-t border-border pt-2">
                  <Link className="block py-2 font-medium" href={href(lang, { kind: "hub", key: "tools" })}>{t.nav.tools}</Link>
                </li>
                <li>
                  <Link className="block py-2 font-medium" href={href(lang, { kind: "hub", key: "shop" })}>{t.nav.shop}</Link>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
      {siteConfig.isTemporaryBrand && (
        <p className="bg-sand py-1 text-center text-xs text-charcoal">{t.common.dev}</p>
      )}
    </header>
  );
}
