import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { formatDate, getDictionary, interpolate } from "@/i18n";
import { href, toolKeys, type ToolKey } from "@/i18n/routes";
import { tools } from "@/content/tools";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ArticleCard } from "@/components/article/ArticleCard";
import { RichText } from "@/components/article/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRelatedArticles, type ArticleDetail } from "@/lib/content/articles";
import { getProductsForArticle } from "@/lib/content/catalog";
import { extractToc } from "@/lib/content/rich-text";
import { absoluteUrl } from "@/lib/seo/metadata";
import { AdSlot } from "@/components/ads/AdSlot";
import type { AdContext } from "@/components/ads/ThirdPartyScripts";

export async function ArticleView({ lang, article, ad = null }: { lang: Lang; article: ArticleDetail; ad?: AdContext | null }) {
  const t = getDictionary(lang);
  const url = href(lang, { kind: "article", category: article.category, slug: article.slug });
  const toc = extractToc(article.content);
  const [related, products] = await Promise.all([getRelatedArticles(article), getProductsForArticle(article.id)]);
  const relatedTools = article.relatedToolKeys.filter((k): k is ToolKey => (toolKeys as readonly string[]).includes(k));
  const updated = article.contentUpdatedAt && article.contentUpdatedAt > article.publishedAt ? article.contentUpdatedAt : null;

  return (
    <article className="pb-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.metaDescription ?? article.excerpt,
          inLanguage: lang === "pt" ? "pt-PT" : "en",
          datePublished: article.publishedAt,
          dateModified: updated ?? article.publishedAt,
          mainEntityOfPage: absoluteUrl(url),
          image: article.image ? [article.image.url] : undefined,
          author: article.author
            ? { "@type": "Person", name: article.author.name, url: absoluteUrl(href(lang, { kind: "author", slug: article.author.slug })) }
            : undefined,
          publisher: { "@type": "Organization", name: siteConfig.publisher.name ?? siteConfig.brandName, url: siteConfig.siteUrl },
        }}
      />
      {article.faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: article.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
          }}
        />
      )}

      {article.isDraft && (
        <p role="note" className="bg-charcoal px-5 py-2 text-center text-sm text-ivory">
          {lang === "pt" ? "Rascunho — pré-visualização local, não publicado" : "Draft — local preview, not published"}
        </p>
      )}
      <header className="mx-auto max-w-4xl px-5 pt-12 md:pt-16">
        <Breadcrumbs
          lang={lang}
          items={[
            { label: siteConfig.brandName, href: href(lang, { kind: "home" }) },
            { label: t.nav[article.category], href: href(lang, { kind: "category", key: article.category }) },
            { label: article.title, href: url },
          ]}
        />
        <p className="eyebrow mt-10">
          <Link href={href(lang, { kind: "category", key: article.category })}>{t.nav[article.category]}</Link>
        </p>
        <h1 className="mt-4 text-display-xl">{article.title}</h1>
        {article.subtitle && <p className="mt-6 text-xl leading-relaxed text-muted">{article.subtitle}</p>}
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-y border-border py-4 text-sm text-muted">
          {article.author && (
            <span>
              {t.article.by}{" "}
              <Link className="link" href={href(lang, { kind: "author", slug: article.author.slug })}>{article.author.name}</Link>
            </span>
          )}
          <span>{t.article.published} <time dateTime={article.publishedAt}>{formatDate(lang, article.publishedAt)}</time></span>
          {updated && <span>{t.article.updated} <time dateTime={updated}>{formatDate(lang, updated)}</time></span>}
          <span>{interpolate(t.article.readingTime, { minutes: article.readingMinutes })}</span>
        </div>
      </header>

      {article.image && (
        <figure className="mx-auto mt-10 max-w-page md:px-8">
          <div className="relative aspect-[3/2] bg-sand">
            <Image src={article.image.url} alt={article.image.alt} fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
          </div>
          {(article.image.caption || article.image.credit) && (
            <figcaption className="mt-2 px-5 text-sm text-muted md:px-0">
              {article.image.caption} {article.image.credit && <span className="text-xs">— {article.image.credit}</span>}
            </figcaption>
          )}
        </figure>
      )}

      <div className="mx-auto mt-12 grid max-w-page gap-12 px-5 md:px-8 lg:grid-cols-[1fr_minmax(0,42rem)_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          {toc.length > 1 && (
            <nav aria-label={t.a11y.toc} className="text-sm">
              <p className="eyebrow">{t.article.toc}</p>
              <ol className="mt-4 space-y-2 border-l border-border">
                {toc.map((entry) => (
                  <li key={entry.id} className={entry.level === 3 ? "pl-7" : "pl-4"}>
                    <a className="text-muted hover:text-charcoal" href={`#${entry.id}`}>{entry.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <AdSlot placement="sidebar" ad={ad} lang={lang} className="mt-10 hidden lg:block" />
        </aside>

        <div className="min-w-0">
          {article.hasAffiliateLinks && (
            <p role="note" className="mb-8 border-l-2 border-olive bg-white p-4 text-sm text-muted">
              {t.article.affiliateNotice}{" "}
              <Link className="link" href={href(lang, { kind: "page", key: "affiliateDisclosure" })}>{t.article.affiliatePolicyLink}</Link>
            </p>
          )}
          <RichText
            doc={article.content}
            lang={lang}
            ads={{
              afterIntro: <AdSlot placement="afterIntro" ad={ad} lang={lang} />,
              betweenSections: <AdSlot placement="betweenSections" ad={ad} lang={lang} />,
            }}
          />

          {article.faqs.length > 0 && (
            <section className="mt-14">
              <h2 className="text-display-md">{t.article.faq}</h2>
              <div className="mt-6">
                {article.faqs.map((f, i) => (
                  <details key={i} className="border-b border-border py-4">
                    <summary className="cursor-pointer font-medium">{f.question}</summary>
                    <p className="mt-3 leading-relaxed text-muted">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {article.sources.length > 0 && (
            <section className="mt-14 text-sm">
              <h2 className="text-2xl">{t.article.sources}</h2>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
                {article.sources.map((s, i) => (
                  <li key={i}>
                    {s.url && /^https?:\/\//.test(s.url) ? <a className="link" href={s.url} rel="noopener" target="_blank">{s.title}</a> : s.title}
                    {s.publisher && <>, {s.publisher}</>}
                    {s.publishedAt && <>, {formatDate(lang, s.publishedAt)}</>}
                    {s.accessedAt && <> ({lang === "pt" ? "consultado em" : "accessed"} {formatDate(lang, s.accessedAt)})</>}
                    {s.notes && <span className="block text-xs">{s.notes}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {products.length > 0 && (
            <section className="mt-14">
              <h2 className="text-2xl">{t.article.relatedProducts}</h2>
              <ul className="mt-4 space-y-3">
                {products.map((p) => (
                  <li key={p.id}><Link className="link" href={href(lang, { kind: "product", slug: p.slug })}>{p.title}</Link> <span className="text-sm text-muted">— {p.excerpt}</span></li>
                ))}
              </ul>
            </section>
          )}

          <AdSlot placement="endOfArticle" ad={ad} lang={lang} />

          {relatedTools.length > 0 && (
            <section className="mt-14">
              <h2 className="text-2xl">{t.article.relatedTools}</h2>
              <ul className="mt-4 space-y-3">
                {relatedTools.map((k) => (
                  <li key={k}><Link className="link" href={href(lang, { kind: "tool", key: k })}>{tools[k].copy[lang].title}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-24 max-w-page px-5 md:px-8">
          <h2 className="border-t border-charcoal pt-6 text-display-md">{t.article.related}</h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => <ArticleCard key={a.id} lang={lang} article={a} />)}
          </div>
          <AdSlot placement="betweenRelated" ad={ad} lang={lang} />
        </section>
      )}
    </article>
  );
}
