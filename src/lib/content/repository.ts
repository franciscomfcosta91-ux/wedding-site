/**
 * File-based content repository. Reads `content/` once per build, validates
 * everything and exposes typed, published-only collections.
 *
 * Visibility: an item is public when `status: published` and its `date` is
 * not in the future at build time. With CONTENT_PREVIEW=1 (local/preview
 * only) drafts are shown too, always with noindex.
 */
// Paths are marked turbopackIgnore: content is read at build time only (all pages are static).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import { langs, type Lang } from "../../i18n/config";
import { href, toolKeys, type CategoryKey } from "../../i18n/routes";
import { markdownToDoc, splitFrontMatter, type Resolvers } from "./markdown";
import { readingMinutes, type RichNode } from "./rich-text";
import { affiliatesFile, articleFrontMatter, authorsFile, productFrontMatter, redirectsFile, type ArticleFrontMatter, type ContentImage, type ProductFrontMatter } from "./schema";
import { redirectConflict, redirectSchema } from "./redirects";
import { decideRoute, type RoutingSnapshot } from "../routing/route-check";

export interface ContentItem<F> {
  key: string;
  lang: Lang;
  file: string;
  fm: F;
  body: string;
  doc: RichNode;
  visible: boolean;
  draft: boolean;
}

export interface ContentLibrary {
  articles: ContentItem<ArticleFrontMatter>[];
  products: ContentItem<z.infer<typeof productFrontMatter>>[];
  authors: z.infer<typeof authorsFile>;
  affiliates: z.infer<typeof affiliatesFile>;
  redirects: Array<{ from: string; to: string }>;
  errors: string[];
  warnings: string[];
}

export function contentDir(): string {
  return process.env.CONTENT_DIR ?? join(/* turbopackIgnore: true */ process.cwd(), "content");
}

function publicDir(): string {
  return process.env.PUBLIC_DIR ?? join(/* turbopackIgnore: true */ process.cwd(), "public");
}

function readYaml(path: string): unknown {
  return existsSync(/* turbopackIgnore: true */ path) ? parseYaml(readFileSync(/* turbopackIgnore: true */ path, "utf8")) ?? {} : undefined;
}

function zodMessage(file: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${file}: ${i.path.join(/* turbopackIgnore: true */ ".") || "(root)"} — ${i.message}`);
}

export function loadLibrary(options: { dir?: string; now?: Date; preview?: boolean } = {}): ContentLibrary {
  const dir = options.dir ?? contentDir();
  const today = (options.now ?? new Date()).toISOString().slice(0, 10);
  const preview = options.preview ?? process.env.CONTENT_PREVIEW === "1";
  const errors: string[] = [];
  const warnings: string[] = [];

  const authorsRaw = readYaml(join(/* turbopackIgnore: true */ dir, "authors.yml")) ?? {};
  const authorsParsed = authorsFile.safeParse(authorsRaw);
  if (!authorsParsed.success) errors.push(...zodMessage("authors.yml", authorsParsed.error));
  const authors = authorsParsed.success ? authorsParsed.data : {};

  const affRaw = readYaml(join(/* turbopackIgnore: true */ dir, "affiliates.yml")) ?? {};
  const affParsed = affiliatesFile.safeParse(affRaw);
  if (!affParsed.success) errors.push(...zodMessage("affiliates.yml", affParsed.error));
  const affiliates = affParsed.success ? affParsed.data : {};

  function readCollection<S extends z.ZodTypeAny>(folder: string, schema: S) {
    const root = join(/* turbopackIgnore: true */ dir, folder);
    const items: Array<Omit<ContentItem<z.infer<S>>, "doc">> = [];
    if (!existsSync(/* turbopackIgnore: true */ root)) return items;
    for (const key of readdirSync(/* turbopackIgnore: true */ root).sort()) {
      const keyDir = join(/* turbopackIgnore: true */ root, key);
      if (!statSync(/* turbopackIgnore: true */ keyDir).isDirectory()) continue;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) errors.push(`${folder}/${key}: folder names use lowercase letters, digits and hyphens`);
      for (const name of readdirSync(/* turbopackIgnore: true */ keyDir)) {
        const lang = name.replace(/\.md$/, "");
        const file = `${folder}/${key}/${name}`;
        if (!name.endsWith(".md") || !(langs as readonly string[]).includes(lang)) {
          if (name.endsWith(".md")) errors.push(`${file}: file name must be pt.md or en.md`);
          continue;
        }
        const { data, body } = splitFrontMatter(readFileSync(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ keyDir, name), "utf8"));
        const parsed = schema.safeParse(data);
        if (!parsed.success) {
          errors.push(...zodMessage(file, parsed.error));
          continue;
        }
        const fm = parsed.data as { status: string; date: string };
        const draft = fm.status !== "published" || fm.date > today;
        items.push({ key, lang: lang as Lang, file, fm: parsed.data, body, draft, visible: !draft || preview });
      }
    }
    return items;
  }

  const rawArticles = readCollection("articles", articleFrontMatter);
  const rawProducts = readCollection("products", productFrontMatter);

  // Uniqueness of slugs per language and collection.
  for (const [label, list] of [["article", rawArticles], ["product", rawProducts]] as const) {
    const seen = new Map<string, string>();
    for (const i of list) {
      const k = `${i.lang}/${(i.fm as { slug: string }).slug}`;
      if (seen.has(k)) errors.push(`${i.file}: ${label} slug "${(i.fm as { slug: string }).slug}" already used by ${seen.get(k)}`);
      seen.set(k, i.file);
    }
  }

  const findArticle = (key: string, lang: Lang) => rawArticles.find((a) => a.key === key && a.lang === lang && a.visible);
  const findProduct = (key: string, lang: Lang) => rawProducts.find((p) => p.key === key && p.lang === lang && p.visible);

  const resolversFor = (lang: Lang): Resolvers => ({
    article: (key) => {
      const a = findArticle(key, lang);
      return a ? href(lang, { kind: "article", category: a.fm.category as CategoryKey, slug: a.fm.slug }) : undefined;
    },
    tool: (key) => ((toolKeys as readonly string[]).includes(key) ? href(lang, { kind: "tool", key: key as (typeof toolKeys)[number] }) : undefined),
    product: (key) => {
      const p = findProduct(key, lang);
      return p ? { href: href(lang, { kind: "product", slug: p.fm.slug }), slug: p.fm.slug, title: p.fm.title } : undefined;
    },
    affiliate: (id) => {
      const a = affiliates[id];
      if (!a || !a.active) return undefined;
      return { provider: a.provider, url: a.url, itemName: a.name[lang] ?? a.name.pt ?? a.name.en ?? id, note: a.note[lang] ?? "" };
    },
  });

  const checkImage = (file: string, img: ContentImage | undefined) => {
    if (img && !existsSync(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ publicDir(), img.src))) errors.push(`${file}: image file not found: public${img.src}`);
  };

  const convert = <F>(item: Omit<ContentItem<F>, "doc">): ContentItem<F> => {
    const { doc, issues } = markdownToDoc(item.body, resolversFor(item.lang));
    // Published content must be clean; drafts only warn.
    (item.draft ? warnings : errors).push(...issues.map((m) => `${item.file}: ${m}`));
    const walk = (n: RichNode) => {
      if (n.type === "image" && typeof n.attrs?.src === "string" && n.attrs.src.startsWith("/images/") && !existsSync(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ publicDir(), n.attrs.src))) {
        (item.draft ? warnings : errors).push(`${item.file}: image file not found: public${n.attrs.src}`);
      }
      n.content?.forEach(walk);
    };
    walk(doc);
    return { ...item, doc };
  };

  const articles = rawArticles.map(convert);
  const products = rawProducts.map(convert);

  for (const a of articles) {
    const fm = a.fm;
    const bucket = a.draft ? warnings : errors;
    if (fm.author && !authors[fm.author]) bucket.push(`${a.file}: unknown author "${fm.author}" (add it to authors.yml)`);
    for (const r of fm.related) if (!findArticle(r, a.lang)) bucket.push(`${a.file}: related article "${r}" does not exist or is not published in ${a.lang}`);
    for (const p of fm.products) if (!findProduct(p, a.lang)) bucket.push(`${a.file}: product "${p}" does not exist or is not published in ${a.lang}`);
    checkImage(a.file, fm.image);
    checkImage(a.file, fm.seo.ogImage);
    // Discover/social guideline: large featured images, ideally 16:9.
    if (fm.image && fm.image.width < 1200) warnings.push(`${a.file}: featured image is ${fm.image.width}px wide (recommended ≥ 1200px, ideally 1920×1080)`);
    else if (fm.image && Math.abs(fm.image.width / fm.image.height - 16 / 9) > 0.02) warnings.push(`${a.file}: featured image is not 16:9 (${fm.image.width}×${fm.image.height}); the article page crops it to 16:9`);
    if (!a.draft && !fm.seo.description) warnings.push(`${a.file}: no seo.description (the excerpt is used instead)`);
  }
  for (const p of products) {
    checkImage(p.file, p.fm.cover);
    p.fm.previews.forEach((img) => checkImage(p.file, img));
    for (const k of p.fm.relatedProducts) if (!rawProducts.some((x) => x.key === k)) errors.push(`${p.file}: related product "${k}" does not exist`);
    for (const k of p.fm.articles) if (!rawArticles.some((x) => x.key === k)) errors.push(`${p.file}: related article "${k}" does not exist`);
  }

  // Redirects: explicit file + previous slugs of visible articles.
  const redirects: Array<{ from: string; to: string }> = [];
  const redirectsRaw = redirectsFile.safeParse(readYaml(join(/* turbopackIgnore: true */ dir, "redirects.yml")) ?? []);
  if (!redirectsRaw.success) errors.push(...zodMessage("redirects.yml", redirectsRaw.error));
  const add = (r: { from: string; to: string }, file: string) => {
    const v = redirectSchema.safeParse(r);
    if (!v.success) return errors.push(`${file}: redirect ${r.from} → ${r.to}: ${v.error.issues[0]?.message}`);
    const conflict = redirectConflict(redirects, r);
    if (conflict) return errors.push(`${file}: redirect ${r.from} → ${r.to}: ${conflict}`);
    redirects.push(r);
  };
  for (const r of redirectsRaw.success ? redirectsRaw.data : []) add(r, "redirects.yml");
  for (const a of articles.filter((x) => !x.draft)) {
    const to = href(a.lang, { kind: "article", category: a.fm.category as CategoryKey, slug: a.fm.slug });
    for (const old of a.fm.redirectFrom) add({ from: href(a.lang, { kind: "article", category: a.fm.category as CategoryKey, slug: old }), to }, a.file);
  }

  // Hand-written internal links ("/pt/...") must point to an existing public page.
  const snapshot: RoutingSnapshot = {
    articles: new Map(articles.filter((a) => a.visible).map((a) => [`${a.lang}/${a.fm.slug}`, a.fm.category as CategoryKey])),
    slugHistory: new Map(),
    products: new Set(products.filter((p) => p.visible).map((p) => `${p.lang}/${p.fm.slug}`)),
    authors: new Set(Object.keys(authors)),
    redirects: new Map(redirects.map((r) => [r.from, { to: r.to, permanent: true }])),
  };
  for (const item of [...articles, ...products]) {
    const walk = (n: RichNode) => {
      for (const m of n.marks ?? []) {
        const link = m.type === "link" && typeof m.attrs?.href === "string" ? m.attrs.href : "";
        if (link.startsWith("/") && !link.startsWith("/images/")) {
          const d = decideRoute(link.split(/[?#]/)[0], snapshot);
          if (d.type === "notFound" || d.type === "unknown") (item.draft ? warnings : errors).push(`${item.file}: broken internal link ${link}`);
        }
      }
      n.content?.forEach(walk);
    };
    walk(item.doc);
  }

  return { articles, products, authors, affiliates, redirects, errors, warnings };
}

let cached: ContentLibrary | null = null;

/** Library for the running build. Invalid content fails production builds. */
export function getLibrary(): ContentLibrary {
  if (cached) return cached;
  cached = loadLibrary();
  if (cached.errors.length && process.env.NODE_ENV === "production") {
    throw new Error(`Invalid content:\n- ${cached.errors.join(/* turbopackIgnore: true */ "\n- ")}`);
  }
  return cached;
}

export function articleReadingMinutes(doc: RichNode): number {
  return readingMinutes(doc);
}

export type ProductItem = ContentItem<ProductFrontMatter>;
export type ArticleItem = ContentItem<ArticleFrontMatter>;
