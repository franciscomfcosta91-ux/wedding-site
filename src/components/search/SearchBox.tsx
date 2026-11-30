"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { interpolate } from "@/i18n";
import type { SearchEntry } from "@/app/search-index.json/route";

function normalise(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function scoreEntry(entry: SearchEntry, terms: string[]): number {
  const title = normalise(entry.title);
  const rest = normalise(`${entry.excerpt} ${entry.keywords} ${entry.label}`);
  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 3;
    else if (rest.includes(term)) score += 1;
    else return 0;
  }
  return score;
}

export function SearchBox({ lang, labels }: { lang: Lang; labels: { placeholder: string; submit: string; results: string; none: string } }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the ?q= parameter once after mount
    setQuery(q.slice(0, 100));
    fetch("/search-index.json")
      .then((r) => r.json())
      .then((data: SearchEntry[]) => setIndex(data.filter((e) => e.lang === lang)))
      .catch(() => setIndex([]));
  }, [lang]);

  const terms = useMemo(() => normalise(query).split(/\s+/).filter((t) => t.length > 1).slice(0, 8), [query]);
  const results = useMemo(
    () => (index && terms.length ? index.map((e) => ({ e, s: scoreEntry(e, terms) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 30) : []),
    [index, terms],
  );

  return (
    <>
      <form
        role="search"
        className="mt-8 flex max-w-xl gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const url = new URL(window.location.href);
          url.searchParams.set("q", query);
          window.history.replaceState(null, "", url);
        }}
      >
        <label htmlFor="q" className="sr-only">{labels.placeholder}</label>
        <input id="q" name="q" type="search" maxLength={100} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.placeholder} className="field-input" />
        <button className="btn btn-primary" type="submit">{labels.submit}</button>
      </form>
      {terms.length > 0 && index && (
        <section className="mt-10" aria-live="polite">
          <p className="text-muted">{results.length ? interpolate(labels.results, { count: results.length, query }) : interpolate(labels.none, { query })}</p>
          <ul className="mt-6 space-y-6">
            {results.map(({ e }) => (
              <li key={e.url}>
                <p className="eyebrow">{e.label}</p>
                <Link className="mt-1 block font-display text-2xl hover:text-olive-text" href={e.url}>{e.title}</Link>
                <p className="mt-1 text-sm text-muted">{e.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
