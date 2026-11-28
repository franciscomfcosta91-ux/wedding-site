import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/routes";
import { toolList } from "@/content/tools";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export function ToolsHubView({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: t.nav.tools, href: href(lang, { kind: "hub", key: "tools" }) }]} />
      <header className="mt-8 max-w-3xl">
        <h1 className="text-display-xl">{t.tools.hubTitle}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t.tools.hubIntro}</p>
      </header>
      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {toolList().map((tool) => (
          <li key={tool.key}>
            <Link href={href(lang, { kind: "tool", key: tool.key })} className="group flex h-full flex-col border border-border bg-white p-7 transition-colors hover:border-charcoal">
              <h2 className="text-2xl group-hover:text-olive-text">{tool.copy[lang].title}</h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{tool.copy[lang].metaDescription}</p>
              <span className="mt-6 text-sm font-medium">{t.tools.open} →</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-muted">
        <Link className="link" href={href(lang, { kind: "page", key: "toolMethodology" })}>{t.tools.methodologyLink}</Link>
      </p>
    </div>
  );
}
