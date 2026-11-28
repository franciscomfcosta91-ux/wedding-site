import { Suspense } from "react";
import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { getDictionary, interpolate } from "@/i18n";
import { href } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { searchArticles } from "@/lib/content/articles";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { ArticleCard } from "@/components/article/ArticleCard";

function normalise(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

async function Results({ lang, searchParams }: { lang: Lang; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = getDictionary(lang);
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 100);
  if (!query) return null;
  const q = normalise(query);
  const toolsFound = toolList().filter((tool) => normalise(`${tool.copy[lang].title} ${tool.copy[lang].metaDescription}`).includes(q));
  const articles = await searchArticles(lang, query);
  const count = toolsFound.length + articles.length;
  return (
    <section className="mt-12" aria-live="polite">
      <p className="text-muted">{count > 0 ? interpolate(t.search.results, { count, query }) : interpolate(t.search.none, { query })}</p>
      {!isSupabaseConfigured() && <p className="mt-2 text-sm text-muted">{t.search.unavailable}</p>}
      {toolsFound.length > 0 && (
        <ul className="mt-8 space-y-3">
          {toolsFound.map((tool) => (
            <li key={tool.key}><Link className="link font-display text-xl" href={href(lang, { kind: "tool", key: tool.key })}>{tool.copy[lang].title}</Link></li>
          ))}
        </ul>
      )}
      {articles.length > 0 && (
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => <ArticleCard key={a.id} lang={lang} article={a} headingLevel={2} />)}
        </div>
      )}
    </section>
  );
}

export function SearchView({ lang, searchParams }: { lang: Lang; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <h1 className="text-display-lg">{t.pages.search}</h1>
      <form role="search" action={href(lang, { kind: "page", key: "search" })} method="get" className="mt-8 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">{t.search.placeholder}</label>
        <input id="q" name="q" type="search" maxLength={100} placeholder={t.search.placeholder} className="field-input" />
        <button className="btn btn-primary" type="submit">{t.search.submit}</button>
      </form>
      <Suspense fallback={null}>
        <Results lang={lang} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
