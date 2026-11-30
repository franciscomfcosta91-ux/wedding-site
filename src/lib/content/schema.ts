/**
 * Front-matter and data-file schemas for the file-based content library.
 *
 * content/
 *   articles/<key>/pt.md, en.md   ← same folder = translations of each other
 *   products/<key>/pt.md, en.md
 *   authors.yml  affiliates.yml  redirects.yml
 *
 * Every file is validated at build time; invalid content fails the build.
 */
import { z } from "zod";
import { categoryKeys, toolKeys } from "../../i18n/routes";
import { productCategories } from "./product-categories";

const date = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD"));

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, digits and hyphens")
  .max(120)
  .refine((s) => !/^(pagina|page)-\d+$/.test(s), "Reserved for pagination");

const httpsUrl = z.url({ protocol: /^https$/ });
const optionalHttpUrl = z.url({ protocol: /^https?$/ }).optional();

export const imageSchema = z.object({
  src: z.string().regex(/^\/images\/[\w\-./]+\.(jpe?g|png|webp|avif)$/i, "Images live in public/images/ (jpg, png, webp, avif)"),
  alt: z.string().trim().min(1, "Alt text is required"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  /** e.g. "own photo", "Unsplash licence", "written permission from X". Required for every image. */
  license: z.string().trim().min(1, "Licence/permission is required for every image"),
  /** Where the image comes from (licensor page, press kit…), when applicable. */
  source: z.url().optional(),
  /**
   * photo: real photograph · illustration: drawn/graphic · ai: AI-generated
   * conceptual image (labelled on the page; never presented as a real event).
   */
  kind: z.enum(["photo", "illustration", "ai"]).default("photo"),
});
export type ContentImage = z.infer<typeof imageSchema>;

export const sourceSchema = z.object({
  title: z.string().min(1),
  url: optionalHttpUrl,
  publisher: z.string().optional(),
  publishedAt: date.optional(),
  accessedAt: date.optional(),
  notes: z.string().optional(),
});

const faqSchema = z.object({ question: z.string().min(1), answer: z.string().min(1) });

const seoSchema = z
  .object({
    title: z.string().max(70).optional(),
    description: z.string().max(170).optional(),
    ogTitle: z.string().max(100).optional(),
    ogDescription: z.string().max(200).optional(),
    ogImage: imageSchema.optional(),
    canonical: httpsUrl.optional(),
    noindex: z.boolean().default(false),
  })
  .default({ noindex: false });

export const articleTypes = [
  "news",
  "celebrity",
  "feature",
  "trend",
  "style",
  "inspiration",
  "realWedding",
  "guide",
  "roundup",
  "travel",
  "opinion",
  "reference",
] as const;
export type ArticleType = (typeof articleTypes)[number];

/** Pinterest asset (2:3, ideally 1000×1500) with localized title/description. */
const pinSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  image: imageSchema,
});

export const articleFrontMatter = z
  .object({
    title: z.string().min(1).max(200),
    slug,
    category: z.enum(categoryKeys),
    /** Editorial format: drives labels, layout details and structured data. */
    type: z.enum(articleTypes).default("feature"),
    status: z.enum(["draft", "published"]),
    date,
    /** Last MEANINGFUL update (not typo fixes). */
    updated: date.optional(),
    /** Last editorial review of facts/prices. */
    reviewed: date.optional(),
    subtitle: z.string().optional(),
    excerpt: z.string().min(1).max(500),
    author: z.string().optional(),
    tags: z.array(z.string()).default([]),
    market: z.string().optional(),
    image: imageSchema.optional(),
    /** Homepage placement: one "lead" cover story, several "secondary". */
    homepage: z.enum(["lead", "secondary"]).optional(),
    /** Manually curated "Editor's picks". */
    editorsPick: z.boolean().default(false),
    /** Legacy flag: featured in its category. */
    featured: z.boolean().default(false),
    ads: z.boolean().default(true),
    /** For news/celebrity coverage: date of the event reported. */
    eventDate: date.optional(),
    /** Time-sensitive content: shows the event date and is reviewed sooner. */
    timeSensitive: z.boolean().default(false),
    /** INTERNAL notes on what was verified and how (never rendered). */
    verificationNotes: z.string().optional(),
    /** Pinterest assets prepared for this article (not rendered on the page). */
    pins: z.array(pinSchema).max(5).default([]),
    seo: seoSchema,
    sources: z.array(sourceSchema).default([]),
    faqs: z.array(faqSchema).default([]),
    /** Folder keys of related articles. */
    related: z.array(z.string()).default([]),
    tools: z.array(z.enum(toolKeys)).default([]),
    /** Folder keys of related digital products. */
    products: z.array(z.string()).default([]),
    /** Previous slugs: permanent redirects are generated automatically. */
    redirectFrom: z.array(slug).default([]),
  })
  .strict();
export type ArticleFrontMatter = z.infer<typeof articleFrontMatter>;

export const productFrontMatter = z
  .object({
    title: z.string().min(1).max(200),
    slug,
    status: z.enum(["draft", "published"]),
    date,
    excerpt: z.string().min(1).max(500),
    category: z.enum(productCategories),
    price: z.number().min(0).optional(),
    currency: z.enum(["EUR", "GBP", "USD"]).optional(),
    checkoutProvider: z.string().regex(/^[a-z0-9-]+$/).default("gumroad"),
    checkoutUrl: httpsUrl.optional(),
    format: z.string().optional(),
    languages: z.array(z.enum(["pt", "en"])).default([]),
    features: z.array(z.string()).default([]),
    includedFiles: z.array(z.string()).default([]),
    benefits: z.array(z.string()).default([]),
    compatibility: z.string().optional(),
    instructions: z.string().optional(),
    faqs: z.array(faqSchema).default([]),
    cover: imageSchema.optional(),
    previews: z.array(imageSchema).default([]),
    order: z.number().int().default(0),
    featured: z.boolean().default(false),
    tools: z.array(z.enum(toolKeys)).default([]),
    articles: z.array(z.string()).default([]),
    relatedProducts: z.array(z.string()).default([]),
    seo: seoSchema,
  })
  .strict()
  .refine((p) => (p.price === undefined) === (p.currency === undefined), { message: "price and currency go together", path: ["currency"] })
  .refine((p) => p.status !== "published" || p.checkoutUrl !== undefined, {
    message: "A product can only be published when it is actually on sale (checkoutUrl required)",
    path: ["checkoutUrl"],
  });
export type ProductFrontMatter = z.infer<typeof productFrontMatter>;

export const authorsFile = z.record(
  slug,
  z.object({
    /** Institutional authorship: the editorial desk, not individuals. */
    type: z.enum(["organization", "person"]).default("organization"),
    name: z.union([z.string().min(1), z.object({ pt: z.string().min(1), en: z.string().min(1) })]),
    role: z.object({ pt: z.string(), en: z.string() }).partial().default({}),
    /** Real experience only — never invented credentials. */
    bio: z.object({ pt: z.string(), en: z.string() }).partial().default({}),
    sameAs: z.array(httpsUrl).default([]),
  }),
);

export const affiliatesFile = z.record(
  z.string().regex(/^[a-z0-9-]+$/),
  z.object({
    provider: z.string().regex(/^[a-z0-9-]+$/),
    url: httpsUrl,
    name: z.object({ pt: z.string(), en: z.string() }).partial(),
    note: z.object({ pt: z.string(), en: z.string() }).partial().default({}),
    market: z.string().optional(),
    lastChecked: date.optional(),
    active: z.boolean().default(true),
  }),
);

export const redirectsFile = z.array(z.object({ from: z.string(), to: z.string() })).default([]);
