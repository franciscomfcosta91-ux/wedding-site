/**
 * Rich-text document model (TipTap/ProseMirror JSON).
 *
 * Content is stored as structured JSON and rendered by React from an explicit
 * allowlist of node and mark types. No stored HTML is ever injected, so
 * scripts or event handlers in content cannot execute. URLs are validated on
 * both save (schema) and render.
 */
import { z } from "zod";

export interface RichMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  text?: string;
  marks?: RichMark[];
}

export const allowedNodeTypes = [
  "doc",
  "paragraph",
  "heading",
  "text",
  "hardBreak",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "horizontalRule",
  "table",
  "tableRow",
  "tableHeader",
  "tableCell",
  "image",
  "callout",
  "affiliateBlock",
  "productBlock",
  "faq",
  "faqItem",
  "relatedTool",
  "sourceRef",
] as const;

export const allowedMarkTypes = ["bold", "italic", "link"] as const;

const nodeSchema: z.ZodType<RichNode> = z.lazy(() =>
  z.object({
    type: z.enum(allowedNodeTypes),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(nodeSchema).max(5000).optional(),
    text: z.string().max(20000).optional(),
    marks: z
      .array(z.object({ type: z.enum(allowedMarkTypes), attrs: z.record(z.string(), z.unknown()).optional() }))
      .max(10)
      .optional(),
  }),
);

export const richDocSchema = nodeSchema.refine((n) => n.type === "doc", "Root must be a doc node");

/** Accept only http(s), site-relative and mailto URLs. */
export function safeHref(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (v.startsWith("#")) return v;
  try {
    const url = new URL(v);
    if (url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:") return url.toString();
  } catch {
    // invalid URL
  }
  return undefined;
}

export function nodeText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(nodeText).join("");
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/** Build heading anchors (unique ids) shared by the TOC and the renderer. */
export function headingIds(doc: RichNode): Map<RichNode, string> {
  const ids = new Map<RichNode, string>();
  const used = new Map<string, number>();
  for (const node of doc.content ?? []) {
    if (node.type !== "heading") continue;
    const base = slugify(nodeText(node)) || "section";
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    ids.set(node, count === 0 ? base : `${base}-${count + 1}`);
  }
  return ids;
}

export function extractToc(doc: RichNode, ids = headingIds(doc)): TocEntry[] {
  const toc: TocEntry[] = [];
  for (const node of doc.content ?? []) {
    const level = Number(node.attrs?.level);
    if (node.type === "heading" && (level === 2 || level === 3)) {
      toc.push({ id: ids.get(node)!, text: nodeText(node), level });
    }
  }
  return toc;
}

export function wordCount(doc: RichNode): number {
  const text = nodeText(doc);
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(doc: RichNode, wordsPerMinute = 220): number {
  return Math.max(1, Math.round(wordCount(doc) / wordsPerMinute));
}

/** Commercial content detection drives the automatic affiliate disclosure. */
export function containsAffiliateContent(doc: RichNode): boolean {
  if (doc.type === "affiliateBlock") return true;
  if (doc.marks?.some((m) => m.type === "link" && m.attrs?.rel === "sponsored")) return true;
  return (doc.content ?? []).some(containsAffiliateContent);
}
