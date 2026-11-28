/**
 * Lightweight routing snapshot for Proxy: only slugs, no content. Cached in
 * memory per server instance for a few minutes and refreshed early (with a
 * rate limit) when an unknown slug is requested, so newly published articles
 * are found immediately while bots probing random URLs cannot cause a
 * refresh on every request.
 */
import type { CategoryKey } from "@/i18n/routes";
import type { RoutingSnapshot } from "./route-check";

const TTL_MS = 5 * 60_000;
const MIN_REFRESH_MS = 20_000;

let cached: { snapshot: RoutingSnapshot; fetchedAt: number } | null = null;
let inflight: Promise<RoutingSnapshot | null> | null = null;

async function rest<T>(path: string): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`snapshot ${path}: ${res.status}`);
  return (await res.json()) as T;
}

async function load(): Promise<RoutingSnapshot> {
  const [articles, history, products, authors, redirects] = await Promise.all([
    rest<Array<{ lang: string; slug: string; category: CategoryKey }>>("articles?select=lang,slug,category&limit=20000"),
    rest<Array<{ lang: string; slug: string; article: { slug: string; category: CategoryKey } | null }>>(
      "article_slug_history?select=lang,slug,article:articles(slug,category)&limit=20000",
    ),
    rest<Array<{ lang: string; slug: string }>>("products?select=lang,slug&limit=5000"),
    rest<Array<{ slug: string }>>("authors?select=slug&limit=500"),
    rest<Array<{ from_path: string; to_path: string; permanent: boolean }>>("redirects?select=from_path,to_path,permanent&limit=5000"),
  ]);
  return {
    articles: new Map(articles.map((a) => [`${a.lang}/${a.slug}`, a.category])),
    slugHistory: new Map(
      history.filter((h) => h.article).map((h) => [`${h.lang}/${h.slug}`, { slug: h.article!.slug, category: h.article!.category }]),
    ),
    products: new Set(products.map((p) => `${p.lang}/${p.slug}`)),
    authors: new Set(authors.map((a) => a.slug)),
    redirects: new Map(redirects.map((r) => [r.from_path.replace(/\/$/, ""), { to: r.to_path, permanent: r.permanent }])),
  };
}

export const EMPTY_SNAPSHOT: RoutingSnapshot = {
  articles: new Map(),
  slugHistory: new Map(),
  products: new Set(),
  authors: new Set(),
  redirects: new Map(),
};

/**
 * Returns the snapshot, or `null` if it cannot be loaded (callers then fail
 * open and let the page render). Without Supabase there is no content, so an
 * empty snapshot is returned.
 */
export async function getRoutingSnapshot(opts: { forceFresh?: boolean } = {}): Promise<RoutingSnapshot | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return EMPTY_SNAPSHOT;
  const now = Date.now();
  const age = cached ? now - cached.fetchedAt : Infinity;
  const stale = age > TTL_MS || (opts.forceFresh && age > MIN_REFRESH_MS);
  if (cached && !stale) return cached.snapshot;
  inflight ??= load()
    .then((snapshot) => {
      cached = { snapshot, fetchedAt: Date.now() };
      return snapshot;
    })
    .catch(() => cached?.snapshot ?? null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
