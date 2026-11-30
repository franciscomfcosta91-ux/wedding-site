import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Gift, ListChecks, Users, Wallet, Wine, type LucideIcon } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isLang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, type ToolKey } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { PageShell } from "@/components/layout/PageShell";
import { CenteredHeader, CoverStory, FeatureBand, ListCard, NumberedList, SectionHeader, SectionRail, SideColumn, hasCoverImage } from "@/components/home/HomeBlocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdSlot } from "@/components/ads/AdSlot";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { activeCategories, getHomepageSelection, getLatestArticles, type ArticleSummary } from "@/lib/content/articles";
import { getProducts } from "@/lib/content/catalog";
import { buildMetadata } from "@/lib/seo/metadata";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

const alternates = { pt: "/pt", en: "/en" };

/** Thin line icons for the tools (decorative). */
const toolIcons: Record<ToolKey, LucideIcon> = {
  budget: Wallet,
  costPerGuest: Users,
  drinks: Wine,
  gift: Gift,
  checklist: ListChecks,
  timeline: CalendarClock,
};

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
  // Side column next to the cover: curated secondary stories (or the latest).
  let side = take(selection.secondary.length ? selection.secondary : latestAll, 4);
  // A single secondary story would leave the side column mostly empty: show
  // the cover full width instead and let that story flow into "Latest".
  if (side.length < 2) {
    side.forEach((a) => shown.delete(a.id));
    side = [];
  }
  // Horizontal feature: the next story with a photograph (not a diagram).
  const feature = latestAll.find((a) => !shown.has(a.id) && hasCoverImage(a)) ?? null;
  if (feature) shown.add(feature.id);
  const latest = take(latestAll, 4);
  const rails = categories.map((k) => [k, take(latestAll.filter((a) => a.category === k), 3)] as const).filter(([, list]) => list.length > 0);
  const picks = selection.editorsPicks.filter((a) => !shown.has(a.id)).slice(0, 4);
  const ad: AdContext | null = lead ? { pageType: "home", path: `/${lang}` } : null;
  // When the white tools band is the last block, absorb the footer's top
  // margin (mt-24 in SiteFooter) so no empty ivory strip separates them.
  const toolsIsLast = publishedProducts.length === 0;

  return (
    <PageShell lang={lang} alternates={alternates} ad={ad}>
      <JsonLd data={websiteJsonLd(lang)} />
      <JsonLd data={organizationJsonLd()} />

      {lead ? (
        <div className="mx-auto max-w-page px-5 pt-6 md:px-8 md:pt-12">
          {side.length > 0 ? (
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
              <section aria-label={t.home.coverStory} className="lg:col-span-8">
                <CoverStory lang={lang} article={lead} wide={false} />
              </section>
              <div className="border-t border-border pt-8 lg:col-span-4 lg:border-t-0 lg:pt-0">
                <SideColumn lang={lang} articles={side} id="also-featured" />
              </div>
            </div>
          ) : (
            <section aria-label={t.home.coverStory}>
              <CoverStory lang={lang} article={lead} wide />
            </section>
          )}
        </div>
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

      {feature && <FeatureBand lang={lang} article={feature} />}

      {latest.length > 0 && (
        <section aria-labelledby="latest" className={`mx-auto max-w-page px-5 md:px-8 ${feature ? "mt-16 md:mt-20" : "mt-16 md:mt-24"}`}>
          <SectionHeader id="latest" title={t.home.latest} link={href(lang, { kind: "hub", key: "latest" })} linkLabel={t.home.seeAll} />
          <ul className="mt-8 grid gap-x-12 divide-y divide-border lg:grid-cols-2 lg:divide-y-0">
            {latest.map((a) => (
              <li key={a.id} className="py-5 lg:border-b lg:border-border lg:py-7">
                <ListCard lang={lang} article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdSlot placement="betweenRelated" ad={ad} lang={lang} className="mx-auto max-w-page px-5 md:px-8" />

      {rails.map(([k, list], i) => (
        <section key={k} aria-labelledby={`rail-${k}`} className="mx-auto mt-16 max-w-page px-5 md:mt-20 md:px-8">
          <SectionHeader id={`rail-${k}`} title={t.nav[k]} link={href(lang, { kind: "category", key: k })} linkLabel={t.home.seeAll} />
          <SectionRail lang={lang} articles={list} mirrored={i % 2 === 1} />
        </section>
      ))}

      {picks.length > 0 && (
        <section aria-labelledby="picks" className="mx-auto mt-16 max-w-page px-5 md:mt-20 md:px-8">
          <CenteredHeader id="picks" title={t.home.editorsPicks} />
          <NumberedList lang={lang} articles={picks} />
        </section>
      )}

      <section aria-labelledby="tools" className={`mt-16 bg-white py-14 md:mt-24 md:py-20${toolsIsLast ? " -mb-24" : ""}`}>
        <div className="mx-auto max-w-page px-5 md:px-8">
          <CenteredHeader id="tools" title={t.home.featuredTools} />
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted">{t.home.featuredToolsText}</p>
          <ul className="mt-10 grid gap-x-10 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {toolList().map((tool) => {
              const Icon = toolIcons[tool.key];
              return (
                <li key={tool.key} className="border-t border-border">
                  <Link href={href(lang, { kind: "tool", key: tool.key })} className="group flex items-start gap-4 py-4 sm:py-6">
                    <Icon aria-hidden strokeWidth={1.25} className="mt-0.5 size-6 shrink-0 text-champagne-text sm:mt-1 sm:size-7" />
                    <span>
                      <span className="font-display text-xl leading-snug group-hover:text-sage-text sm:text-2xl">{tool.copy[lang].title}</span>
                      <span className="mt-2 hidden text-sm leading-relaxed text-muted sm:block">{tool.copy[lang].metaDescription}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-center">
            <Link href={href(lang, { kind: "hub", key: "tools" })} className="text-xs font-semibold uppercase tracking-[0.14em] hover:text-sage-text">
              {t.home.seeAll}
            </Link>
          </p>
        </div>
      </section>

      {publishedProducts.length > 0 && (
        <section aria-labelledby="shop" className="mx-auto mt-16 max-w-page px-5 md:mt-20 md:px-8">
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
