import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isLang, type Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { categoryKeys, href, type CategoryKey } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { PageShell } from "@/components/layout/PageShell";
import { ArticleCard } from "@/components/article/ArticleCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFeaturedArticle, getLatestArticles, type ArticleSummary } from "@/lib/content/articles";
import { getProducts } from "@/lib/content/catalog";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";

const alternates = { pt: "/pt", en: "/en" };

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata({
    lang,
    title: `${siteConfig.brandName} — ${t.meta.homeTitle}`,
    description: siteConfig.editorialDescription[lang],
    path: `/${lang}`,
    alternates,
    isHome: true,
  });
}

function SectionHeader({ title, text, link, linkLabel }: { title: string; text?: string; link?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-col gap-3 border-t border-charcoal pt-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 className="text-display-md">{title}</h2>
        {text && <p className="mt-2 max-w-xl text-muted">{text}</p>}
      </div>
      {link && linkLabel && (
        <Link href={link} className="inline-flex items-center gap-2 text-sm font-medium hover:text-olive-text">
          {linkLabel} <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

function ArticleRow({ lang, articles }: { lang: Lang; articles: ArticleSummary[] }) {
  return (
    <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.id} lang={lang} article={a} />
      ))}
    </div>
  );
}

async function CategoryShowcase({ lang, category, title, text }: { lang: Lang; category: CategoryKey; title: string; text?: string }) {
  const t = getDictionary(lang);
  const articles = await getLatestArticles(lang, 3, category);
  if (articles.length === 0) return null;
  return (
    <section className="mx-auto mt-24 max-w-page px-5 md:px-8">
      <SectionHeader title={title} text={text} link={href(lang, { kind: "category", key: category })} linkLabel={t.home.seeAll} />
      <ArticleRow lang={lang} articles={articles} />
    </section>
  );
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [featured, latest, products] = await Promise.all([
    getFeaturedArticle(lang),
    getLatestArticles(lang, 7),
    getProducts(lang, 3),
  ]);
  const latestWithoutFeatured = latest.filter((a) => a.id !== featured?.id).slice(0, 6);
  const featuredTools = toolList().filter((tool) => tool.phase === 1);

  return (
    <PageShell lang={lang} alternates={alternates} ad={featured || latest.length > 0 ? { pageType: "home", path: `/${lang}` } : null}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: siteConfig.brandName,
          url: absoluteUrl(`/${lang}`),
          inLanguage: lang === "pt" ? "pt-PT" : "en",
          description: siteConfig.editorialDescription[lang],
          potentialAction: {
            "@type": "SearchAction",
            target: `${absoluteUrl(href(lang, { kind: "page", key: "search" }))}?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      {/* Hero: value proposition first */}
      <section className="mx-auto max-w-page px-5 pb-16 pt-14 md:px-8 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">{t.home.eyebrow}</p>
            <h1 className="mt-5 text-display-xl">{t.home.heroTitle}</h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-muted">{t.home.heroText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn btn-primary" href={href(lang, { kind: "hub", key: "tools" })}>{t.home.heroPrimary}</Link>
              <Link className="btn btn-secondary" href={href(lang, { kind: "category", key: "planning" })}>{t.home.heroSecondary}</Link>
            </div>
          </div>
        </div>
      </section>

      {featured && (
        <section aria-labelledby="featured" className="mx-auto max-w-page px-5 md:px-8">
          <h2 id="featured" className="eyebrow mb-6">{t.home.featured}</h2>
          <ArticleCard lang={lang} article={featured} size="lg" />
        </section>
      )}

      {latestWithoutFeatured.length > 0 ? (
        <section className="mx-auto mt-24 max-w-page px-5 md:px-8">
          <SectionHeader title={t.home.latest} />
          <ArticleRow lang={lang} articles={latestWithoutFeatured} />
        </section>
      ) : (
        !featured && (
          <p className="mx-auto max-w-page px-5 text-muted md:px-8">{t.home.noArticlesYet}</p>
        )
      )}

      {/* Planning topics */}
      <section className="mx-auto mt-24 max-w-page px-5 md:px-8">
        <SectionHeader title={t.home.topics} />
        <ul className="mt-8 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {categoryKeys.map((k) => (
            <li key={k} className="bg-ivory">
              <Link href={href(lang, { kind: "category", key: k })} className="block h-full p-6 transition-colors hover:bg-white">
                <span className="font-display text-2xl">{t.nav[k]}</span>
                <span className="mt-2 block text-sm leading-relaxed text-muted">{t.categoryDescriptions[k]}</span>
              </Link>
            </li>
          ))}
          <li className="bg-charcoal text-ivory">
            <Link href={href(lang, { kind: "hub", key: "tools" })} className="block h-full p-6 transition-colors hover:bg-olive-text">
              <span className="font-display text-2xl">{t.nav.tools}</span>
              <span className="mt-2 block text-sm leading-relaxed text-sand">{t.home.featuredToolsText}</span>
            </Link>
          </li>
        </ul>
      </section>

      {/* Free tools */}
      <section className="mt-24 bg-white py-20">
        <div className="mx-auto max-w-page px-5 md:px-8">
          <SectionHeader
            title={t.home.featuredTools}
            text={t.home.featuredToolsText}
            link={href(lang, { kind: "hub", key: "tools" })}
            linkLabel={t.home.seeAll}
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTools.map((tool) => (
              <li key={tool.key}>
                <Link href={href(lang, { kind: "tool", key: tool.key })} className="group block h-full border border-border p-6 transition-colors hover:border-charcoal">
                  <span className="font-display text-2xl group-hover:text-olive-text">{tool.copy[lang].title}</span>
                  <span className="mt-3 block text-sm leading-relaxed text-muted">{tool.copy[lang].metaDescription}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CategoryShowcase lang={lang} category="costs" title={t.home.costsTitle} text={t.home.costsText} />
      <CategoryShowcase lang={lang} category="inspiration" title={t.home.inspirationTitle} />
      <CategoryShowcase lang={lang} category="venues" title={t.home.destinationTitle} text={t.home.destinationText} />
      <CategoryShowcase lang={lang} category="honeymoon" title={t.home.honeymoonTitle} />

      {products.length > 0 && (
        <section className="mx-auto mt-24 max-w-page px-5 md:px-8">
          <SectionHeader title={t.home.shopTitle} text={t.home.shopText} link={href(lang, { kind: "hub", key: "shop" })} linkLabel={t.home.seeAll} />
          <ul className="mt-8 grid gap-8 sm:grid-cols-3">
            {products.map((p) => (
              <li key={p.id}>
                <Link href={href(lang, { kind: "product", slug: p.slug })} className="block hover:text-olive-text">
                  <span className="font-display text-2xl">{p.title}</span>
                  <span className="mt-2 block text-sm text-muted">{p.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
