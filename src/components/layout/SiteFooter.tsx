import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, type PageKey } from "@/i18n/routes";
import { activeCategories } from "@/lib/content/articles";
import { visibleProducts } from "@/lib/content/catalog";
import { PrivacySettingsButton } from "./PrivacySettingsButton";

const aboutPages: PageKey[] = ["about", "contact", "editorialPolicy", "corrections", "howWeReview", "toolMethodology"];
const policyPages: PageKey[] = [
  "affiliateDisclosure",
  "advertisingDisclosure",
  "privacy",
  "cookies",
  "terms",
  "digitalProductsInfo",
];

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  const year = 2026; // Static so the footer stays prerenderable; update via config if needed.
  const social = Object.entries(siteConfig.social).filter(([, url]) => Boolean(url)) as Array<[string, string]>;

  return (
    <footer className="no-print mt-24 border-t border-border bg-white">
      <div className="mx-auto grid max-w-page gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div>
          <Image src={siteConfig.logo.wordmark.src} alt={siteConfig.brandName} width={siteConfig.logo.wordmark.width} height={siteConfig.logo.wordmark.height} className="h-7 w-auto" />
          <p className="mt-3 text-[0.6875rem] uppercase tracking-[0.24em] text-muted">{siteConfig.descriptor[lang]}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">{siteConfig.editorialDescription[lang]}</p>
          {social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {social.map(([name, url]) => (
                <li key={name}>
                  <a className="link capitalize" href={url} rel="noopener me" target="_blank">{name}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label={t.a11y.footerNav} className="contents">
          <div>
            <h2 className="eyebrow !font-sans">{t.footer.sections}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {activeCategories(lang).length > 0 && (
                <li><Link className="hover:text-olive-text" href={href(lang, { kind: "hub", key: "latest" })}>{t.nav.latest}</Link></li>
              )}
              {activeCategories(lang).map((k) => (
                <li key={k}><Link className="hover:text-olive-text" href={href(lang, { kind: "category", key: k })}>{t.nav[k]}</Link></li>
              ))}
              <li><Link className="hover:text-olive-text" href={href(lang, { kind: "hub", key: "tools" })}>{t.nav.tools}</Link></li>
              {visibleProducts(lang).some((p) => !p.draft) && (
                <li><Link className="hover:text-olive-text" href={href(lang, { kind: "hub", key: "shop" })}>{t.nav.shop}</Link></li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow !font-sans">{t.footer.about}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {aboutPages.map((k) => (
                <li key={k}><Link className="hover:text-olive-text" href={href(lang, { kind: "page", key: k })}>{t.pages[k]}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow !font-sans">{t.footer.policies}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {policyPages.map((k) => (
                <li key={k}><Link className="hover:text-olive-text" href={href(lang, { kind: "page", key: k })}>{t.pages[k]}</Link></li>
              ))}
              <li><PrivacySettingsButton label={t.footer.privacySettings} fallbackHref={href(lang, { kind: "page", key: "cookies" })} /></li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-page space-y-2 px-5 py-6 text-xs leading-relaxed text-muted md:px-8">
          <p>{t.footer.disclaimer}</p>
          <p>© {year} {siteConfig.brandName}. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
