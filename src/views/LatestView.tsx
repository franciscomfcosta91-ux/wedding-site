import { Fragment } from "react";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleCard } from "@/components/article/ArticleCard";
import { AdSlot } from "@/components/ads/AdSlot";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { getLatestArticles } from "@/lib/content/articles";

/** Latest stories across all sections, by real publication date. */
export async function LatestView({ lang, ad = null }: { lang: Lang; ad?: AdContext | null }) {
  const t = getDictionary(lang);
  const articles = await getLatestArticles(lang, 48);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: t.nav.latest, href: href(lang, { kind: "hub", key: "latest" }) }]} />
      <h1 className="mt-8 border-b border-ink pb-6 text-display-xl">{t.nav.latest}</h1>
      <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a, i) => (
          <Fragment key={a.id}>
            <ArticleCard lang={lang} article={a} headingLevel={2} />
            {i === 5 && articles.length > 6 && <AdSlot placement="categoryArchive" ad={ad} lang={lang} className="sm:col-span-2 lg:col-span-3" />}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
