import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ExternalLink, Info } from "lucide-react";
import { getAffiliateProvider } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, toolKeys, type ToolKey } from "@/i18n/routes";
import { tools } from "@/content/tools";
import { headingIds, nodeText, safeHref, type RichNode } from "@/lib/content/rich-text";
import { SPONSORED_REL, validateAffiliateUrl } from "@/lib/affiliates";

interface Ctx {
  lang: Lang;
  ids: Map<RichNode, string>;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function renderText(node: RichNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") out = <strong>{out}</strong>;
    else if (mark.type === "italic") out = <em>{out}</em>;
    else if (mark.type === "link") {
      const url = safeHref(mark.attrs?.href);
      if (!url) continue;
      const sponsored = mark.attrs?.rel === "sponsored";
      const internal = url.startsWith("/") || url.startsWith("#");
      out = internal ? (
        <Link href={url}>{out}</Link>
      ) : (
        <a href={url} rel={sponsored ? SPONSORED_REL : "noopener"} target="_blank">
          {out}
        </a>
      );
    }
  }
  return <span key={key}>{out}</span>;
}

function children(node: RichNode, ctx: Ctx): ReactNode[] {
  return (node.content ?? []).map((child, i) => renderNode(child, ctx, i));
}

function renderNode(node: RichNode, ctx: Ctx, key: number): ReactNode {
  const t = getDictionary(ctx.lang);
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return <p key={key}>{children(node, ctx)}</p>;
    case "hardBreak":
      return <br key={key} />;
    case "heading": {
      const level = Number(node.attrs?.level);
      const id = ctx.ids.get(node);
      if (level === 3) return <h3 key={key} id={id}>{children(node, ctx)}</h3>;
      if (level === 4) return <h4 key={key} id={id}>{children(node, ctx)}</h4>;
      return <h2 key={key} id={id}>{children(node, ctx)}</h2>;
    }
    case "bulletList":
      return <ul key={key}>{children(node, ctx)}</ul>;
    case "orderedList":
      return <ol key={key}>{children(node, ctx)}</ol>;
    case "listItem":
      return <li key={key}>{children(node, ctx)}</li>;
    case "blockquote":
      return <blockquote key={key}>{children(node, ctx)}</blockquote>;
    case "horizontalRule":
      return <hr key={key} className="border-border" />;
    case "table":
      return (
        <div key={key} className="overflow-x-auto" tabIndex={0} role="region" aria-label={ctx.lang === "pt" ? "Tabela (deslize para ver mais)" : "Table (scroll to see more)"}>
          <table>
            <tbody>{children(node, ctx)}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return <tr key={key}>{children(node, ctx)}</tr>;
    case "tableHeader":
      return <th key={key} scope="col">{children(node, ctx)}</th>;
    case "tableCell":
      return <td key={key}>{children(node, ctx)}</td>;
    case "image": {
      const src = safeHref(node.attrs?.src);
      if (!src) return null;
      const alt = str(node.attrs?.alt) ?? "";
      const caption = str(node.attrs?.caption);
      const credit = str(node.attrs?.credit);
      return (
        <figure key={key} className="my-10">
          {/* eslint-disable-next-line @next/next/no-img-element -- dimensions unknown for inline CMS images */}
          <img src={src} alt={alt} loading="lazy" decoding="async" className="h-auto w-full" />
          {(caption || credit) && (
            <figcaption className="mt-2 text-sm text-muted">
              {caption}
              {credit && <span className="block text-xs">{credit}</span>}
            </figcaption>
          )}
        </figure>
      );
    }
    case "callout":
      return (
        <aside key={key} className="flex gap-3 border-l-2 border-olive bg-white p-5 text-[0.9875rem]">
          <Info aria-hidden className="mt-1 size-5 shrink-0 text-olive-text" />
          <div className="space-y-3">{children(node, ctx)}</div>
        </aside>
      );
    case "affiliateBlock": {
      const provider = str(node.attrs?.provider) ?? "";
      const url = validateAffiliateUrl(provider, str(node.attrs?.url) ?? "");
      if (!url) return null;
      const config = getAffiliateProvider(provider);
      const name = str(node.attrs?.itemName);
      const note = str(node.attrs?.note);
      return (
        <aside key={key} className="not-prose border border-border bg-white p-5">
          <p className="eyebrow">{t.common.sponsored}</p>
          {name && <p className="mt-2 font-display text-2xl">{name}</p>}
          {note && <p className="mt-2 text-[0.9375rem] text-muted">{note}</p>}
          <a href={url} rel={SPONSORED_REL} target="_blank" className="btn btn-primary mt-4">
            {config?.ctaLabel[ctx.lang] ?? name ?? url}
            <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">({t.common.externalLink})</span>
          </a>
          {config && <p className="mt-3 text-xs text-muted">{config.disclosure[ctx.lang]}</p>}
        </aside>
      );
    }
    case "productBlock": {
      const slug = str(node.attrs?.slug);
      const title = str(node.attrs?.title);
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) return null;
      return (
        <aside key={key} className="border border-border bg-sand/40 p-5">
          <p className="eyebrow">{t.nav.shop}</p>
          <Link className="mt-2 block font-display text-2xl hover:text-olive-text" href={href(ctx.lang, { kind: "product", slug })}>
            {title ?? slug}
          </Link>
        </aside>
      );
    }
    case "relatedTool": {
      const toolKey = str(node.attrs?.tool);
      if (!toolKey || !(toolKeys as readonly string[]).includes(toolKey)) return null;
      const tool = tools[toolKey as ToolKey];
      return (
        <aside key={key} className="border border-border bg-white p-5">
          <p className="eyebrow">{t.nav.tools}</p>
          <Link className="mt-2 block font-display text-2xl hover:text-olive-text" href={href(ctx.lang, { kind: "tool", key: tool.key })}>
            {tool.copy[ctx.lang].title}
          </Link>
          <p className="mt-2 text-sm text-muted">{tool.copy[ctx.lang].metaDescription}</p>
        </aside>
      );
    }
    case "faq":
      return (
        <section key={key} className="space-y-3">
          {children(node, ctx)}
        </section>
      );
    case "faqItem": {
      const question = str(node.attrs?.question);
      if (!question) return null;
      return (
        <details key={key} className="border-b border-border py-3">
          <summary className="cursor-pointer font-medium">{question}</summary>
          <div className="mt-2 space-y-3 text-muted">{children(node, ctx)}</div>
        </details>
      );
    }
    case "sourceRef": {
      const url = safeHref(node.attrs?.url);
      const label = str(node.attrs?.label) ?? nodeText(node);
      return url ? (
        <sup key={key}>
          <a href={url} rel="noopener" target="_blank" className="text-olive-text">[{label}]</a>
        </sup>
      ) : null;
    }
    default:
      // Unknown node types are dropped, never rendered as raw markup.
      return null;
  }
}

const COMMERCIAL = new Set(["affiliateBlock", "productBlock"]);

/**
 * Optional ad insertion points: before the first H2 (after the introduction)
 * and before the third H2 (between sections). Never directly next to an
 * affiliate or product block.
 */
export function RichText({ doc, lang, ads }: { doc: RichNode; lang: Lang; ads?: { afterIntro?: ReactNode; betweenSections?: ReactNode } }) {
  const ctx: Ctx = { lang, ids: headingIds(doc) };
  const nodes = doc.content ?? [];
  const h2 = nodes.map((n, i) => (n.type === "heading" && Number(n.attrs?.level) === 2 ? i : -1)).filter((i) => i > 0);
  const safe = (i: number) => !COMMERCIAL.has(nodes[i - 1]?.type ?? "") && !COMMERCIAL.has(nodes[i]?.type ?? "");
  const slots = new Map<number, ReactNode>();
  if (ads?.afterIntro && h2[0] !== undefined && safe(h2[0])) slots.set(h2[0], ads.afterIntro);
  if (ads?.betweenSections && h2[2] !== undefined && safe(h2[2])) slots.set(h2[2], ads.betweenSections);
  return (
    <div className="prose-editorial">
      {nodes.map((n, i) => (
        <Fragment key={i}>
          {slots.get(i)}
          {renderNode(n, ctx, i)}
        </Fragment>
      ))}
    </div>
  );
}
