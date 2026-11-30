import type { Metadata } from "next";
import Image from "next/image";
import { ImageFallback } from "@/components/article/ImageFallback";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isLang, type Lang } from "@/i18n/config";
import { getDictionary, formatDate } from "@/i18n";
import { href, type CategoryKey } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { PageShell } from "@/components/layout/PageShell";
import { ArticleCard } from "@/components/article/ArticleCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { activeCategories, getHomepageSelection, getLatestArticles, type ArticleSummary } from "@/lib/content/articles";
import { getProducts } from "@/lib/content/catalog";
import { buildMetadata } from "@/lib/seo/metadata";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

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

function SectionHeader({ title, link, linkLabel, id }: { title: string; link?: string; linkLabel?: string; id: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-t border-ink pt-4">
      <h2 id={id} className="text-display-md">{title}</h2>
      {link && linkLabel && (
        <Link href={link} className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-sage-text">
          {linkLabel} <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

function CoverStory({ lang, article }: { lang: Lang; article: ArticleSummary }) {
  const t = getDictionary(lang);
  const url = href(lang, { kind: "article", category: article.category, slug: article.slug });
  return (
    <article className="group grid gap-8 lg:grid-cols-12 lg:items-center">
      <Link href={url} className="relative block aspect-video overflow-hidden bg-linen lg:col-span-7" tabIndex={-1} aria-hidden>
        {article.image ? (
          <Image src={article.image.url} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
        ) : (
          <ImageFallback />
        )}
      </Link>
      <div className="lg:col-span-5">
        <p className="eyebrow">{t.home.coverStory} · {t.nav[article.category]}</p>
        <h2 className="mt-4 text-display-lg">
          <Link href={url} className="hover:text-sage-text">{article.title}</Link>
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-muted">{article.excerpt}</p>
        <p className="mt-5 text-xs uppercase tracking-[0.14em] text-muted">
          <time dateTime={article.publishedAt}>{formatDate(lang, article.publishedAt)}</time>
        </p>
      </div>
    </article>
  );
}

function Rail({ lang, articles }: { lang: Lang; articles: ArticleSummary[] }) {
  return (
    <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => <ArticleCard key={a.id} lang={lang} article={a} />)}
    </div>
  );
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [selection, latestAll, products] = await Promise.all([getHomepageSelection(lang), getLatestArticles(lang, 60), getProducts(lang, 3)]);
  const publishedProducts = products.filter((p) => !p.isDraft);
  const categories = activeCategories(lang);

  // Each article appears once on the front page.
  const shown = new Set<string>();
  const take = (list: ArticleSummary[], n: number) => {
    const out = list.filter((a) => !shown.has(a.id)).slice(0, n);
    out.forEach((a) => shown.add(a.id));
    return out;
  };
  const lead = selection.lead ?? latestAll[0] ?? null;
  if (lead) shown.add(lead.id);
  const supporting = take(selection.secondary.length ? selection.secondary : latestAll, 3);
  const latest = take(latestAll, 6);
  const rails = new Map<CategoryKey, ArticleSummary[]>();
  for (const k of categories) rails.set(k, take(latestAll.filter((a) => a.category === k), 3));
  const picks = selection.editorsPicks.filter((a) => a.id !== lead?.id).slice(0, 4);
  const ad: AdContext | null = lead ? { pageType: "home", path: `/${lang}` } : null;

  const railSection = (k: CategoryKey) => {
    const list = rails.get(k);
    if (!list?.length) return null;
    return (
      <section key={k} aria-labelledby={`rail-${k}`} className="mx-auto mt-20 max-w-page px-5 md:px-8">
        <SectionHeader id={`rail-${k}`} title={t.nav[k]} link={href(lang, { kind: "category", key: k })} linkLabel={t.home.seeAll} />
        <Rail lang={lang} articles={list} />
      </section>
    );
  };

  // When the white tools band is the last block, absorb the footer's top
  // margin (mt-24 in SiteFooter) so no empty ivory strip separates them.
  const toolsIsLast =
    !(["travel", "lifestyle"] as const).some((k) => rails.get(k)?.length) && picks.length === 0 && publishedProducts.length === 0;
  const tools = (
    <section aria-labelledby="tools" className={`mt-20 bg-white py-16${toolsIsLast ? " -mb-24" : ""}`}>
      <div className="mx-auto max-w-page px-5 md:px-8">
        <SectionHeader id="tools" title={t.home.featuredTools} link={href(lang, { kind: "hub", key: "tools" })} linkLabel={t.home.seeAll} />
        <p className="mt-3 max-w-2xl text-muted">{t.home.featuredToolsText}</p>
        <ul className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {toolList().map((tool) => (
            <li key={tool.key} className="bg-white">
              <Link href={href(lang, { kind: "tool", key: tool.key })} className="group block h-full p-6 hover:bg-ivory">
                <span className="font-display text-2xl group-hover:text-sage-text">{tool.copy[lang].title}</span>
                <span className="mt-2 block text-sm leading-relaxed text-muted">{tool.copy[lang].metaDescription}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );

  return (
    <PageShell lang={lang} alternates={alternates} ad={ad}>
      <JsonLd data={websiteJsonLd(lang)} />
      <JsonLd data={organizationJsonLd()} />

      {lead ? (
        <section aria-label={t.home.coverStory} className="mx-auto max-w-page px-5 pt-10 md:px-8 md:pt-14">
          <CoverStory lang={lang} article={lead} />
          {supporting.length > 0 && (
            <div className="mt-14 grid gap-10 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {supporting.map((a) => <ArticleCard key={a.id} lang={lang} article={a} />)}
            </div>
          )}
        </section>
      ) : (
        <section className="mx-auto max-w-page px-5 pb-6 pt-16 text-center md:px-8 md:pt-24">
          <h1 className="mx-auto max-w-4xl text-display-xl">{siteConfig.tagline[lang]}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">{siteConfig.institutionalDescription[lang]}</p>
          <p className="mt-6 text-sm text-muted">{t.home.noArticlesYet}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link className="btn btn-primary" href={href(lang, { kind: "hub", key: "tools" })}>{t.home.heroSecondary}</Link>
          </div>
        </section>
      )}
      {lead && <h1 className="sr-only">{siteConfig.brandName} — {siteConfig.tagline[lang]}</h1>}

      {latest.length > 0 && (
        <section aria-labelledby="latest" className="mx-auto mt-20 max-w-page px-5 md:px-8">
          <SectionHeader id="latest" title={t.home.latest} link={href(lang, { kind: "hub", key: "latest" })} linkLabel={t.home.seeAll} />
          <Rail lang={lang} articles={latest} />
        </section>
      )}

      <AdSlot placement="betweenRelated" ad={ad} lang={lang} className="mx-auto max-w-page px-5 md:px-8" />

      {(["celebrity", "style", "trends", "inspiration", "realWeddings", "planning"] as const).map(railSection)}
      {tools}
      {(["travel", "lifestyle"] as const).map(railSection)}

      {picks.length > 0 && (
        <section aria-labelledby="picks" className="mx-auto mt-20 max-w-page px-5 md:px-8">
          <SectionHeader id="picks" title={t.home.editorsPicks} />
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {picks.map((a) => <ArticleCard key={a.id} lang={lang} article={a} />)}
          </div>
        </section>
      )}

      {publishedProducts.length > 0 && (
        <section aria-labelledby="shop" className="mx-auto mt-20 max-w-page px-5 md:px-8">
          <SectionHeader id="shop" title={t.home.shopTitle} link={href(lang, { kind: "hub", key: "shop" })} linkLabel={t.home.seeAll} />
          <p className="mt-3 text-muted">{t.home.shopText}</p>
          <ul className="mt-8 grid gap-8 sm:grid-cols-3">
            {publishedProducts.map((p) => (
              <li key={p.id}>
                <Link href={href(lang, { kind: "product", slug: p.slug })} className="block hover:text-sage-text">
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
