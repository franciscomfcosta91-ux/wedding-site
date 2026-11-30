/**
 * Markdown → RichNode conversion.
 *
 * Supported beyond standard Markdown + GFM tables:
 *   [text](article:<key>)   internal link to the same-language version of an article
 *   [text](tool:<key>)      link to a tool
 *   [text](product:<key>)   link to a digital product
 *   [text](affiliate:<id>)  sponsored link from content/affiliates.yml
 *   ::affiliate{id="..."}   affiliate recommendation block
 *   ::tool{key="budget"}    related tool block
 *   ::product{key="..."}    digital product block
 *   :::callout … :::        highlighted note
 *
 * Raw HTML is never converted (dropped and reported), so stored content can
 * never inject scripts or markup.
 */
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDirective from "remark-directive";
import { parse as parseYaml } from "yaml";
import type { Root, RootContent, PhrasingContent } from "mdast";
import type { RichMark, RichNode } from "./rich-text";

export interface Resolvers {
  article: (key: string) => string | undefined;
  tool: (key: string) => string | undefined;
  product: (key: string) => { href: string; slug: string; title: string } | undefined;
  affiliate: (id: string) => { provider: string; url: string; itemName: string; note: string } | undefined;
}

export interface ConversionResult {
  doc: RichNode;
  issues: string[];
}

export function splitFrontMatter(source: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return { data: {}, body: source };
  return { data: parseYaml(match[1]) ?? {}, body: match[2] };
}

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);

export function markdownToDoc(markdown: string, resolvers: Resolvers): ConversionResult {
  const tree = processor.runSync(processor.parse(markdown)) as Root;
  const issues: string[] = [];

  const resolveHref = (url: string): { href?: string; rel?: string } => {
    const [scheme, ...rest] = url.split(":");
    const key = rest.join(":");
    switch (scheme) {
      case "article": {
        const href = resolvers.article(key);
        if (!href) issues.push(`Link to unknown or unpublished article "${key}"`);
        return { href };
      }
      case "tool": {
        const href = resolvers.tool(key);
        if (!href) issues.push(`Link to unknown tool "${key}"`);
        return { href };
      }
      case "product": {
        const p = resolvers.product(key);
        if (!p) issues.push(`Link to unknown or unpublished product "${key}"`);
        return { href: p?.href };
      }
      case "affiliate": {
        const a = resolvers.affiliate(key);
        if (!a) issues.push(`Unknown or inactive affiliate link "${key}"`);
        return { href: a?.url, rel: "sponsored" };
      }
      default:
        if (/^(https?:|mailto:|\/|#)/.test(url)) return { href: url };
        issues.push(`Unsupported link "${url}"`);
        return {};
    }
  };

  const inline = (nodes: PhrasingContent[], marks: RichMark[] = []): RichNode[] =>
    nodes.flatMap((n): RichNode[] => {
      switch (n.type) {
        case "text":
          return n.value ? [{ type: "text", text: n.value, ...(marks.length ? { marks } : {}) }] : [];
        case "inlineCode":
          return [{ type: "text", text: n.value, ...(marks.length ? { marks } : {}) }];
        case "strong":
          return inline(n.children, [...marks, { type: "bold" }]);
        case "emphasis":
          return inline(n.children, [...marks, { type: "italic" }]);
        case "delete":
          return inline(n.children, marks);
        case "break":
          return [{ type: "hardBreak" }];
        case "link": {
          const { href, rel } = resolveHref(n.url);
          if (!href) return inline(n.children, marks);
          return inline(n.children, [...marks, { type: "link", attrs: { href, ...(rel ? { rel } : {}) } }]);
        }
        case "html":
          issues.push("Inline HTML is not allowed and was removed");
          return [];
        case "image":
          issues.push("Images must be on their own line");
          return [];
        default:
          return [];
      }
    });

  const attr = (n: { attributes?: Record<string, string | null | undefined> | null }, key: string) => n.attributes?.[key] ?? "";

  const block = (n: RootContent): RichNode[] => {
    switch (n.type) {
      case "paragraph": {
        // A paragraph containing only an image becomes an image block.
        if (n.children.length === 1 && n.children[0].type === "image") {
          const img = n.children[0];
          if (!img.alt?.trim()) issues.push(`Image ${img.url} has no alt text`);
          if (!/^\/images\//.test(img.url)) issues.push(`Image ${img.url} must be stored in public/images/`);
          return [{ type: "image", attrs: { src: img.url, alt: img.alt ?? "", caption: img.title ?? null } }];
        }
        const content = inline(n.children);
        return content.length ? [{ type: "paragraph", content }] : [];
      }
      case "heading":
        if (n.depth === 1) issues.push("Use ## for sections: the article title is the only H1");
        return [{ type: "heading", attrs: { level: Math.min(4, Math.max(2, n.depth)) }, content: inline(n.children) }];
      case "list":
        return [{
          type: n.ordered ? "orderedList" : "bulletList",
          content: n.children.map((li) => ({ type: "listItem", content: li.children.flatMap(block) })),
        }];
      case "blockquote":
        return [{ type: "blockquote", content: n.children.flatMap(block) }];
      case "thematicBreak":
        return [{ type: "horizontalRule" }];
      case "table":
        return [{
          type: "table",
          content: n.children.map((row, i) => ({
            type: "tableRow",
            content: row.children.map((cell) => ({ type: i === 0 ? "tableHeader" : "tableCell", content: [{ type: "paragraph", content: inline(cell.children) }] })),
          })),
        }];
      case "code":
        return [{ type: "paragraph", content: [{ type: "text", text: n.value }] }];
      case "html":
        issues.push("Raw HTML is not allowed and was removed");
        return [];
      case "leafDirective": {
        if (n.name === "affiliate") {
          const a = resolvers.affiliate(attr(n, "id"));
          if (!a) {
            issues.push(`Unknown or inactive affiliate "${attr(n, "id")}"`);
            return [];
          }
          return [{ type: "affiliateBlock", attrs: { provider: a.provider, url: a.url, itemName: a.itemName, note: a.note } }];
        }
        if (n.name === "tool") {
          if (!resolvers.tool(attr(n, "key"))) {
            issues.push(`Unknown tool "${attr(n, "key")}"`);
            return [];
          }
          return [{ type: "relatedTool", attrs: { tool: attr(n, "key") } }];
        }
        if (n.name === "product") {
          const p = resolvers.product(attr(n, "key"));
          if (!p) {
            issues.push(`Unknown or unpublished product "${attr(n, "key")}"`);
            return [];
          }
          return [{ type: "productBlock", attrs: { slug: p.slug, title: p.title } }];
        }
        issues.push(`Unknown block ::${n.name}`);
        return [];
      }
      case "containerDirective":
        if (n.name === "callout") return [{ type: "callout", content: n.children.flatMap(block) }];
        issues.push(`Unknown block :::${n.name}`);
        return n.children.flatMap(block);
      default:
        return [];
    }
  };

  return { doc: { type: "doc", content: tree.children.flatMap(block) }, issues };
}
