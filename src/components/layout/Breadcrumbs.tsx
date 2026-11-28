import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/seo/metadata";

export interface Crumb {
  label: string;
  href: string;
}

export function Breadcrumbs({ lang, items }: { lang: Lang; items: Crumb[] }) {
  const t = getDictionary(lang);
  return (
    <>
      <nav aria-label={t.a11y.breadcrumb} className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, i) => (
            <li key={item.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === items.length - 1 ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link className="hover:text-charcoal underline-offset-4 hover:underline" href={item.href}>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.label,
            item: absoluteUrl(item.href),
          })),
        }}
      />
    </>
  );
}
