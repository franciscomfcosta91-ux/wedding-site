import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { langMeta, langs } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/seo/metadata";

/**
 * Stable, crawlable entry point. No automatic redirect based on IP or
 * browser language: visitors and crawlers choose a language explicitly.
 * This page is the hreflang x-default for the homepages.
 */
export const metadata: Metadata = {
  title: siteConfig.brandName,
  description: `${siteConfig.editorialDescription.pt} ${siteConfig.editorialDescription.en}`,
  alternates: {
    canonical: absoluteUrl("/"),
    languages: buildLanguageAlternates({ pt: "/pt", en: "/en" }, true),
  },
};

export default function LanguageSelectionPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="w-full max-w-3xl text-center">
        <p className="eyebrow">{siteConfig.brandName}</p>
        <h1 className="mt-6 text-display-xl">
          <span className="block">{siteConfig.tagline.pt}</span>
          <span lang="en" className="mt-3 block text-display-md text-muted">{siteConfig.tagline.en}</span>
        </h1>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {langs.map((l) => {
            const t = getDictionary(l);
            return (
              <li key={l} lang={langMeta[l].htmlLang}>
                <Link
                  href={href(l, { kind: "home" })}
                  hrefLang={langMeta[l].hreflang}
                  className="block border border-border bg-white px-6 py-8 transition-colors hover:border-charcoal"
                >
                  <span className="block font-display text-3xl">{langMeta[l].label}</span>
                  <span className="mt-2 block text-sm text-muted">{t.meta.languageSelectTitle}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
