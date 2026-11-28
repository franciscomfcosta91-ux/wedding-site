import Link from "next/link";
import { langMeta, otherLangs, type Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import type { Alternates } from "@/lib/seo/metadata";

/**
 * Links to the equivalent page in the other language. When the current page
 * has no published translation, it links to that language's homepage instead.
 */
export function LanguageSwitcher({ lang, alternates }: { lang: Lang; alternates: Alternates }) {
  const t = getDictionary(lang);
  return (
    <nav aria-label={t.a11y.languageSwitcher}>
      <ul className="flex items-center gap-1 text-sm">
        {otherLangs(lang).map((l) => (
          <li key={l}>
            <Link
              href={alternates[l] ?? href(l, { kind: "home" })}
              hrefLang={langMeta[l].hreflang}
              lang={langMeta[l].htmlLang}
              className="inline-flex min-h-11 items-center px-2 font-medium uppercase tracking-wider hover:text-olive-text"
              prefetch={false}
            >
              <span aria-hidden>{l}</span>
              <span className="sr-only">{langMeta[l].label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
