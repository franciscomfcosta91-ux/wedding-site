import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { href } from "@/i18n/routes";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { Author } from "@/lib/content/catalog";
import { getLatestArticles } from "@/lib/content/articles";
import { absoluteUrl } from "@/lib/seo/metadata";

export async function AuthorView({ lang, author }: { lang: Lang; author: Author }) {
  const url = href(lang, { kind: "author", slug: author.slug });
  const latest = await getLatestArticles(lang, 6);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <JsonLd data={{ "@context": "https://schema.org", "@type": author.isOrganization ? "Organization" : "Person", name: author.name, description: author.bio ?? undefined, url: absoluteUrl(url), sameAs: author.sameAs.length ? author.sameAs : undefined }} />
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: author.name, href: url }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-display-lg">{author.name}</h1>
        {author.role && <p className="eyebrow mt-3">{author.role}</p>}
        {author.bio && <p className="mt-6 text-lg leading-relaxed text-muted whitespace-pre-line">{author.bio}</p>}
      </header>
      {latest.length > 0 && (
        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((a) => <ArticleCard key={a.id} lang={lang} article={a} headingLevel={2} />)}
        </div>
      )}
    </div>
  );
}
