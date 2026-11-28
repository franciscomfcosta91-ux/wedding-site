import Link from "next/link";
import { getDictionary } from "@/i18n";
import { defaultLang } from "@/i18n/config";
import { href } from "@/i18n/routes";
import { PageShell } from "@/components/layout/PageShell";

/**
 * Not-found UI inside a language. `not-found` receives no params, so it uses
 * the default language; links to both homepages keep it useful for everyone.
 */
export default function NotFound() {
  const lang = defaultLang;
  const t = getDictionary(lang);
  return (
    <PageShell lang={lang} alternates={{}}>
      <section className="mx-auto max-w-content px-5 py-24 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-display-lg">{t.notFound.title}</h1>
        <p className="mt-4 text-muted">{t.notFound.text}</p>
        <p lang="en" className="mt-2 text-sm text-muted">{getDictionary("en").notFound.text}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link className="btn btn-primary" href={href("pt", { kind: "home" })}>{t.notFound.home}</Link>
          <Link className="btn btn-secondary" lang="en" href={href("en", { kind: "home" })}>{getDictionary("en").notFound.home}</Link>
        </div>
      </section>
    </PageShell>
  );
}
