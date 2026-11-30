import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ImageFallback } from "@/components/article/ImageFallback";
import type { Lang } from "@/i18n/config";
import { formatDate, getDictionary, interpolate } from "@/i18n";
import { href } from "@/i18n/routes";
import type { ArticleSummary } from "@/lib/content/articles";

/**
 * Editorial building blocks for the front page. Each block has its own
 * rhythm (dominant cover, side column, horizontal feature, list layouts) so
 * the page is not a sequence of identical three-card grids.
 */

const articleUrl = (lang: Lang, a: ArticleSummary) => href(lang, { kind: "article", category: a.category, slug: a.slug });

/** Photographs (and labelled AI imagery) suit large slots; diagrams and
 *  palettes are better inside the article or in small slots. */
export const hasCoverImage = (a: ArticleSummary) => !!a.image && a.image.kind !== "illustration";

function Meta({ lang, article, reading = true }: { lang: Lang; article: ArticleSummary; reading?: boolean }) {
  const t = getDictionary(lang);
  return (
    <p className="text-xs text-muted">
      <time dateTime={article.publishedAt}>{formatDate(lang, article.publishedAt)}</time>
      {reading && <>{" · "}{interpolate(t.article.readingTime, { minutes: article.readingMinutes })}</>}
    </p>
  );
}

function Picture({ article, sizes, priority, className }: { article: ArticleSummary; sizes: string; priority?: boolean; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-linen ${className}`}>
      {article.image ? (
        <Image
          src={article.image.url}
          alt={article.image.alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
        />
      ) : (
        <ImageFallback />
      )}
    </div>
  );
}

/** Section heading with a double editorial rule. */
export function SectionHeader({ title, link, linkLabel, id }: { title: string; link?: string; linkLabel?: string; id: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-t-[3px] border-double border-ink pt-4">
      <h2 id={id} className="text-display-md">{title}</h2>
      {link && linkLabel && (
        <Link href={link} className="inline-flex shrink-0 items-center gap-2 pb-1 text-xs font-semibold uppercase tracking-[0.14em] hover:text-sage-text">
          {linkLabel} <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

/** Centered label between hairlines — a quieter separator. */
export function CenteredHeader({ title, id }: { title: string; id: string }) {
  return (
    <div className="flex items-center gap-5">
      <span aria-hidden className="h-px flex-1 bg-border" />
      <h2 id={id} className="font-display text-2xl italic md:text-3xl">{title}</h2>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Dominant cover story: full-bleed image on mobile, large headline. */
export function CoverStory({ lang, article, wide }: { lang: Lang; article: ArticleSummary; wide: boolean }) {
  const t = getDictionary(lang);
  const url = articleUrl(lang, article);
  return (
    <article className={`group ${wide ? "grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12" : ""}`}>
      <Link href={url} className={`-mx-5 block sm:mx-0 ${wide ? "lg:col-span-8" : ""}`} tabIndex={-1} aria-hidden>
        <Picture article={article} priority sizes="(min-width: 1024px) 66vw, 100vw" className="aspect-[4/3] sm:aspect-video" />
      </Link>
      <div className={wide ? "lg:col-span-4" : "mt-6 md:mt-8"}>
        <p className="eyebrow">{t.home.coverStory} · {t.nav[article.category]}</p>
        <h2 className="mt-3 text-display-lg md:mt-4 lg:text-display-xl">
          <Link href={url} className="hover:text-sage-text">{article.title}</Link>
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted md:mt-5 md:text-xl">{article.excerpt}</p>
        <p className="mt-5 text-xs uppercase tracking-[0.14em] text-muted">
          <time dateTime={article.publishedAt}>{formatDate(lang, article.publishedAt)}</time>
        </p>
      </div>
    </article>
  );
}

/** Standard card without excerpt (used at the top of side columns). */
export function StackCard({ lang, article }: { lang: Lang; article: ArticleSummary }) {
  const t = getDictionary(lang);
  return (
    <article className="group">
      <Link href={articleUrl(lang, article)} className="block">
        <Picture article={article} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[3/2]" />
        <p className="eyebrow mt-4">{t.nav[article.category]}</p>
        <h3 className="mt-2 text-2xl leading-snug transition-colors group-hover:text-olive-text">{article.title}</h3>
      </Link>
      <div className="mt-2"><Meta lang={lang} article={article} /></div>
    </article>
  );
}

/** Compact horizontal card: headline first, small square thumbnail. */
export function CompactCard({ lang, article }: { lang: Lang; article: ArticleSummary }) {
  const t = getDictionary(lang);
  return (
    <article className="group">
      <Link href={articleUrl(lang, article)} className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-[0.6875rem]">{t.nav[article.category]}</p>
          <h3 className="mt-1.5 font-display text-xl leading-snug transition-colors group-hover:text-olive-text">{article.title}</h3>
        </div>
        {article.image && (
          <Picture article={article} sizes="112px" className="aspect-square w-24 shrink-0 sm:w-28" />
        )}
      </Link>
    </article>
  );
}

/** Medium horizontal card: thumbnail left, headline and excerpt right. */
export function ListCard({ lang, article }: { lang: Lang; article: ArticleSummary }) {
  const t = getDictionary(lang);
  return (
    <article className="group">
      <Link href={articleUrl(lang, article)} className="grid grid-cols-[6rem_1fr] items-start gap-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
        <Picture article={article} sizes="(min-width: 640px) 176px, 96px" className="aspect-square sm:aspect-[3/2]" />
        <div className="min-w-0">
          <p className="eyebrow text-[0.6875rem]">{t.nav[article.category]}</p>
          <h3 className="mt-1.5 font-display text-xl leading-snug transition-colors group-hover:text-olive-text sm:text-2xl">{article.title}</h3>
          <p className="mt-2 hidden text-[0.9375rem] leading-relaxed text-muted sm:line-clamp-2">{article.excerpt}</p>
          <div className="mt-2"><Meta lang={lang} article={article} /></div>
        </div>
      </Link>
    </article>
  );
}

/** Side column next to the cover: one picture card, then compact headlines. */
export function SideColumn({ lang, articles, id }: { lang: Lang; articles: ArticleSummary[]; id: string }) {
  const t = getDictionary(lang);
  const [first, ...rest] = articles;
  return (
    <section aria-labelledby={id} className="lg:border-l lg:border-border lg:pl-10">
      <h2 id={id} className="eyebrow border-b border-border pb-3 text-ink">{t.home.alsoFeatured}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-1 lg:gap-6">
      <StackCard lang={lang} article={first} />
      {rest.length > 0 && (
      <ul className="divide-y divide-border border-t border-border sm:border-t-0 lg:border-t">
        {rest.map((a) => (
          <li key={a.id} className="py-5 sm:first:pt-0 lg:first:pt-5"><CompactCard lang={lang} article={a} /></li>
        ))}
      </ul>
      )}
      </div>
    </section>
  );
}

/** Large horizontal feature on a tinted band. */
export function FeatureBand({ lang, article }: { lang: Lang; article: ArticleSummary }) {
  const t = getDictionary(lang);
  const url = articleUrl(lang, article);
  return (
    <section aria-labelledby="feature" className="mt-16 bg-linen/45 py-12 md:mt-24 md:py-20">
      <article className="group mx-auto grid max-w-page gap-8 px-5 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-14">
        <Link href={url} className="-mx-5 block sm:mx-0 lg:col-span-7" tabIndex={-1} aria-hidden>
          <Picture article={article} sizes="(min-width: 1024px) 58vw, 100vw" className="aspect-[3/2]" />
        </Link>
        <div className="lg:col-span-5">
          <p className="eyebrow">{t.home.feature} · {t.nav[article.category]}</p>
          <h2 id="feature" className="mt-4 text-display-lg">
            <Link href={url} className="hover:text-sage-text">{article.title}</Link>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">{article.excerpt}</p>
          <div className="mt-5"><Meta lang={lang} article={article} /></div>
        </div>
      </article>
    </section>
  );
}

/** Section rail: one larger story with a list beside it; mirrored on demand. */
export function SectionRail({ lang, articles, mirrored }: { lang: Lang; articles: ArticleSummary[]; mirrored: boolean }) {
  const [first, ...rest] = articles;
  if (!rest.length) {
    return <div className="mt-8 max-w-4xl"><ListCard lang={lang} article={first} /></div>;
  }
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className={`lg:col-span-7 ${mirrored ? "lg:order-2" : ""}`}><StackCard lang={lang} article={first} /></div>
      <ul className={`divide-y divide-border border-y border-border lg:col-span-5 lg:self-start ${mirrored ? "lg:order-1" : ""}`}>
        {rest.map((a) => <li key={a.id} className="py-6"><ListCard lang={lang} article={a} /></li>)}
      </ul>
    </div>
  );
}

/** Numbered, text-led list (editor's picks). */
export function NumberedList({ lang, articles }: { lang: Lang; articles: ArticleSummary[] }) {
  const t = getDictionary(lang);
  return (
    <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {articles.map((a, i) => (
        <li key={a.id} className="group flex gap-4 border-t border-border pt-5">
          <span aria-hidden className="font-display text-5xl leading-none text-champagne-text">{i + 1}</span>
          <div>
            <p className="eyebrow text-[0.6875rem]">{t.nav[a.category]}</p>
            <h3 className="mt-1.5 font-display text-xl leading-snug">
              <Link href={articleUrl(lang, a)} className="group-hover:text-olive-text">{a.title}</Link>
            </h3>
          </div>
        </li>
      ))}
    </ol>
  );
}
