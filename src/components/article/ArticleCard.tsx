import Image from "next/image";
import { ImageFallback } from "./ImageFallback";
import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { formatDate, getDictionary, interpolate } from "@/i18n";
import { href } from "@/i18n/routes";
import type { ArticleSummary } from "@/lib/content/articles";

export function ArticleCard({
  lang,
  article,
  size = "md",
  headingLevel = 3,
}: {
  lang: Lang;
  article: ArticleSummary;
  size?: "md" | "lg";
  headingLevel?: 2 | 3;
}) {
  const t = getDictionary(lang);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const url = href(lang, { kind: "article", category: article.category, slug: article.slug });
  return (
    <article className="group">
      <Link href={url} className="block">
        <div className="relative aspect-[3/2] overflow-hidden bg-sand">
          {article.image ? (
            <Image
              src={article.image.url}
              alt={article.image.alt}
              fill
              sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
            />
          ) : (
            <ImageFallback />
          )}
        </div>
        <p className="eyebrow mt-5">{t.nav[article.category]}</p>
        <Heading className={`mt-2 ${size === "lg" ? "text-display-lg" : "text-2xl leading-snug"} group-hover:text-olive-text transition-colors`}>
          {article.title}
        </Heading>
      </Link>
      {article.excerpt && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{article.excerpt}</p>}
      <p className="mt-3 text-xs text-muted">
        <time dateTime={article.publishedAt}>{formatDate(lang, article.publishedAt)}</time>
        {" · "}
        {interpolate(t.article.readingTime, { minutes: article.readingMinutes })}
      </p>
    </article>
  );
}
