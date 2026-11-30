import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary, interpolate } from "@/i18n";
import { href, type CategoryKey } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleCard } from "@/components/article/ArticleCard";
import { ARTICLES_PER_PAGE, activeCategories, getCategoryPage, getFeaturedArticle } from "@/lib/content/articles";
import { AdSlot } from "@/components/ads/AdSlot";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { Fragment } from "react";

export function categoryPagePath(lang: Lang, category: CategoryKey, page: number): string {
  const base = href(lang, { kind: "category", key: category });
  return page <= 1 ? base : `${base}/${lang === "pt" ? "pagina" : "page"}-${page}`;
}

export async function CategoryView({ lang, category, page, ad = null }: { lang: Lang; category: CategoryKey; page: number; ad?: AdContext | null }) {
  const t = getDictionary(lang);
  const [{ articles, total }, featured] = await Promise.all([
    getCategoryPage(lang, category, page),
    page === 1 ? getFeaturedArticle(lang, category) : Promise.resolve(null),
  ]);
  const pages = Math.max(1, Math.ceil(total / ARTICLES_PER_PAGE));
  const list = articles.filter((a) => a.id !== featured?.id);
  const relatedTools = toolList().filter((tool) => tool.relatedCategories.includes(category));

  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: t.nav[category], href: href(lang, { kind: "category", key: category }) }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-display-xl">{t.nav[category]}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t.categoryDescriptions[category]}</p>
        {page > 1 && <p className="mt-2 text-sm text-muted">{interpolate(t.category.page, { page })}</p>}
      </header>

      {featured && (
        <div className="mt-14">
          <ArticleCard lang={lang} article={featured} size="lg" headingLevel={2} />
        </div>
      )}

      {list.length > 0 ? (
        <section className="mt-16" aria-label={t.category.articles}>
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a, i) => (
              <Fragment key={a.id}>
                <ArticleCard lang={lang} article={a} headingLevel={2} />
                {i === 5 && list.length > 6 && <AdSlot placement="categoryArchive" ad={ad} lang={lang} className="sm:col-span-2 lg:col-span-3" />}
              </Fragment>
            ))}
          </div>
        </section>
      ) : (
        !featured && <p className="mt-14 text-muted">{t.category.empty}</p>
      )}

      {pages > 1 && (
        <nav aria-label={t.a11y.pagination} className="mt-16 flex items-center justify-between border-t border-border pt-6 text-sm">
          {page > 1 ? <Link rel="prev" className="link" href={categoryPagePath(lang, category, page - 1)}>{t.category.previous}</Link> : <span />}
          <span className="text-muted">{page} / {pages}</span>
          {page < pages ? <Link rel="next" className="link" href={categoryPagePath(lang, category, page + 1)}>{t.category.next}</Link> : <span />}
        </nav>
      )}

      {relatedTools.length > 0 && (
        <section className="mt-20 border-t border-charcoal pt-6">
          <h2 className="text-display-md">{t.article.relatedTools}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <li key={tool.key}>
                <Link className="block border border-border bg-white p-5 hover:border-charcoal" href={href(lang, { kind: "tool", key: tool.key })}>
                  <span className="font-display text-xl">{tool.copy[lang].title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16">
        <h2 className="eyebrow">{t.category.relatedCategories}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {activeCategories(lang).filter((k) => k !== category).map((k) => (
            <li key={k}>
              <Link className="inline-block border border-border px-4 py-2 text-sm hover:border-charcoal" href={href(lang, { kind: "category", key: k })}>{t.nav[k]}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
