import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, langs, type Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import {
  allSectionSegments,
  categorySlugs,
  hubSlugs,
  pageSlugs,
  resolveSection,
  type SectionMatch,
} from "@/i18n/routes";
import { staticPages } from "@/content/pages";
import { PageShell } from "@/components/layout/PageShell";
import { buildMetadata, type Alternates } from "@/lib/seo/metadata";
import { getCategoryPage } from "@/lib/content/articles";
import { getProducts } from "@/lib/content/catalog";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";
import { CategoryView } from "@/views/CategoryView";
import { StaticPageView } from "@/views/StaticPageView";
import { ToolsHubView } from "@/views/ToolsHubView";
import { ShopHubView } from "@/views/ShopHubView";
import { SearchView } from "@/views/SearchView";

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  return isLang(params.lang) ? allSectionSegments(params.lang).map((section) => ({ section })) : [];
}

function alternatesFor(match: SectionMatch): Alternates {
  const map =
    match.kind === "category" ? categorySlugs[match.key] : match.kind === "page" ? pageSlugs[match.key] : hubSlugs[match.key];
  return Object.fromEntries(langs.map((l) => [l, `/${l}/${map[l]}`])) as Alternates;
}

async function resolve(params: Promise<{ lang: string; section: string }>) {
  const { lang, section } = await params;
  if (!isLang(lang)) notFound();
  const match = resolveSection(lang, section);
  if (!match || (match.kind === "hub" && match.key === "authors")) notFound();
  return { lang, match };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[section]">): Promise<Metadata> {
  const { lang, match } = await resolve(params);
  const t = getDictionary(lang);
  const alternates = alternatesFor(match);
  const path = alternates[lang]!;
  if (match.kind === "category") {
    const { total } = await getCategoryPage(lang, match.key, 1);
    return buildMetadata({
      lang,
      title: t.nav[match.key],
      description: t.categoryDescriptions[match.key],
      path,
      alternates,
      // Empty category pages are thin content: keep them out of the index.
      noindex: total === 0,
    });
  }
  if (match.kind === "hub") {
    const title = match.key === "tools" ? t.tools.hubTitle : t.shop.title;
    const description = match.key === "tools" ? t.tools.hubIntro : t.shop.intro;
    return buildMetadata({ lang, title, description, path, alternates });
  }
  if (match.key === "search") {
    return buildMetadata({ lang, title: t.pages.search, description: t.search.placeholder, path, alternates, noindex: true });
  }
  const page = staticPages[match.key];
  return buildMetadata({
    lang,
    title: t.pages[match.key],
    description: page.copy[lang].description,
    path,
    alternates,
    noindex: page.noindex,
  });
}

export default async function SectionPage({ params, searchParams }: PageProps<"/[lang]/[section]">) {
  const { lang, match } = await resolve(params);
  const path = alternatesFor(match)[lang]!;
  // Ads only on sections with real content; never on legal, search or empty pages.
  let ad: AdContext | null = null;
  if (match.kind === "category" && (await getCategoryPage(lang, match.key, 1)).total > 0) ad = { pageType: "category", path };
  if (match.kind === "hub" && match.key === "tools") ad = { pageType: "toolsHub", path };
  if (match.kind === "hub" && match.key === "shop" && (await getProducts(lang, 1)).length > 0) ad = { pageType: "shop", path };
  return (
    <PageShell lang={lang} alternates={alternatesFor(match)} ad={ad}>
      <SectionBody lang={lang} match={match} searchParams={searchParams} ad={ad} />
    </PageShell>
  );
}

function SectionBody({
  lang,
  match,
  searchParams,
  ad,
}: {
  lang: Lang;
  ad: AdContext | null;
  match: SectionMatch;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  switch (match.kind) {
    case "category":
      return <CategoryView lang={lang} category={match.key} page={1} ad={ad} />;
    case "hub":
      return match.key === "tools" ? <ToolsHubView lang={lang} /> : <ShopHubView lang={lang} />;
    case "page":
      return match.key === "search" ? (
        <SearchView lang={lang} searchParams={searchParams} />
      ) : (
        <StaticPageView lang={lang} pageKey={match.key} />
      );
  }
}

