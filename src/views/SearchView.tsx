import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { SearchBox } from "@/components/search/SearchBox";

/** Static search page; matching happens in the browser against /search-index.json. */
export function SearchView({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <h1 className="text-display-lg">{t.pages.search}</h1>
      <SearchBox lang={lang} labels={{ placeholder: t.search.placeholder, submit: t.search.submit, results: t.search.results, none: t.search.none }} />
    </div>
  );
}
