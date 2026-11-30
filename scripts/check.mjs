#!/usr/bin/env node
/**
 * Security and quality gate: `npm run check` (add `-- --e2e` for browser tests).
 * Runs every stage, prints a severity-classified report and exits non-zero on
 * any Critical/High finding. Passing checks do NOT mean the site is secure.
 */
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const args = new Set(process.argv.slice(2));
const findings = [];
const add = (severity, stage, message) => findings.push({ severity, stage, message });

function run(stage, cmd, severity = "high", env = {}) {
  process.stdout.write(`\n▶ ${stage}: ${cmd}\n`);
  const r = spawnSync(cmd, { shell: true, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ...env } });
  add(r.status === 0 ? "info" : severity, stage, r.status === 0 ? "OK" : `Falhou (${cmd})`);
  return r.status === 0;
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// 1. Environment configuration
(() => {
  const example = readFileSync(".env.example", "utf8");
  for (const m of example.matchAll(/^([A-Z0-9_]+)=/gm)) {
    if (/^NEXT_PUBLIC_/.test(m[1]) && /(SECRET|SERVICE_ROLE|PRIVATE|PASSWORD|API_KEY|TOKEN)/.test(m[1])) add("critical", "env", `${m[1]}: um segredo nunca pode ter o prefixo NEXT_PUBLIC_`);
  }
  if (args.has("--production")) {
    const url = process.env.NEXT_PUBLIC_SITE_URL ?? "";
    if (!url.startsWith("https://")) add("high", "env", "NEXT_PUBLIC_SITE_URL tem de ser https:// em produção");
    if (process.env.CONTENT_PREVIEW) add("critical", "env", "CONTENT_PREVIEW não pode estar ativo em produção (publicaria rascunhos)");
  }
  add("info", "env", "Validação de variáveis concluída");
})();

// 2. Secret detection in tracked files
(() => {
  const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean).filter((f) => !/package-lock\.json$|\.(png|jpe?g|ico|webp|avif|woff2?)$/.test(f));
  const patterns = [
    [/eyJhbGciOi[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, "JWT / token"],
    [/sk-(proj-|ant-)?[A-Za-z0-9_-]{20,}/, "Chave de API (OpenAI/Anthropic)"],
    [/AKIA[0-9A-Z]{16}/, "Chave AWS"],
    [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, "Chave privada"],
    [/gh[pousr]_[A-Za-z0-9]{30,}/, "Token GitHub"],
  ];
  let hits = 0;
  for (const f of files) {
    if (!existsSync(f) || f === "scripts/check.mjs") continue;
    const text = readFileSync(f, "utf8");
    for (const [re, label] of patterns) if (re.test(text)) { hits++; add("critical", "secrets", `${label} em ${f}`); }
  }
  for (const f of files) if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".env.example")) add("critical", "secrets", `Ficheiro .env versionado: ${f}`);
  if (!hits) add("info", "secrets", "Nenhum segredo detetado nos ficheiros versionados");
})();

// 3. Static checks, unit tests (calculators, content, SEO, i18n, sanitisation) and content validation
run("typecheck", "npx next typegen && npx tsc --noEmit");
run("lint", "npx eslint");
run("unit tests", "npx vitest run");
run("content", "npx tsx scripts/prepare-content.ts", "critical");

// 4. Dependency vulnerabilities
(() => {
  const r = spawnSync("npm audit --omit=dev --json", { shell: true, encoding: "utf8" });
  try {
    const v = JSON.parse(r.stdout).metadata?.vulnerabilities ?? {};
    if ((v.critical ?? 0) > 0) add("critical", "npm audit", `${v.critical} vulnerabilidades críticas`);
    if ((v.high ?? 0) > 0) add("high", "npm audit", `${v.high} vulnerabilidades altas`);
    if ((v.moderate ?? 0) > 0) add("medium", "npm audit", `${v.moderate} vulnerabilidades moderadas`);
    if (!v.critical && !v.high) add("info", "npm audit", "Sem vulnerabilidades altas/críticas em produção");
  } catch {
    add("low", "npm audit", "Não foi possível consultar o registo npm (rede?)");
  }
})();

// 5. Production build of the real content
const built = run("build", "npx next build", "critical");

// 6. Client bundle must not contain secrets
if (built) {
  const files = walk(".next/static").filter((f) => f.endsWith(".js"));
  let leaks = 0;
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    if (/sk-(proj-|ant-)?[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|SERVICE_ROLE/.test(text)) { leaks++; add("critical", "bundle", `Possível segredo no bundle do browser: ${f}`); }
  }
  if (!leaks) add("info", "bundle", `Nenhum segredo nos ${files.length} ficheiros JS do cliente`);

  // 6b. Indexing mode must match NEXT_PUBLIC_SITE_INDEXABLE (evaluation = noindex everywhere)
  const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE?.trim() === "true";
  const home = existsSync(".next/server/app/pt.html") ? readFileSync(".next/server/app/pt.html", "utf8") : "";
  const hasNoindex = /<meta name="robots" content="noindex/.test(home);
  // Before launch crawlers must be able to fetch pages, or they never see noindex.
  const robotsFile = ".next/server/app/robots.txt.body";
  const robotsTxt = existsSync(robotsFile) ? readFileSync(robotsFile, "utf8") : "";
  const blocksAll = /User-Agent: \*\nDisallow: \/\n/i.test(robotsTxt);
  if (!home) add("high", "indexing", "Página inicial pré-gerada não encontrada (.next/server/app/pt.html)");
  else if (indexable === hasNoindex) add("critical", "indexing", indexable ? "Site marcado como indexável mas a página inicial tem noindex" : "Modo de avaliação sem noindex na página inicial");
  else if (!indexable && blocksAll) add("high", "indexing", "Modo de avaliação com robots.txt Disallow: / — impede os crawlers de lerem o noindex");
  else add(indexable ? "info" : "low", "indexing", indexable ? "Site indexável (lançamento público)" : "Modo de avaliação: noindex em todas as páginas e X-Robots-Tag (crawling permitido para que sejam lidos; privacidade real = Vercel Deployment Protection). Definir NEXT_PUBLIC_SITE_INDEXABLE=true no lançamento");
}

// 7. Broken internal links across every generated page of the real build
if (built) {
  const pages = walk(".next/server/app").filter((f) => f.endsWith(".html"));
  const exists = new Set(pages.map((p) => p.replace(/^\.next\/server\/app/, "").replace(/\/index\.html$|\.html$/, "") || "/"));
  for (const extra of ["/", "/sitemap.xml", "/robots.txt", "/llms.txt", "/search-index.json"]) exists.add(extra);
  const redirectsFile = ".generated/next-redirects.json";
  const redirects = existsSync(redirectsFile) ? JSON.parse(readFileSync(redirectsFile, "utf8")) : [];
  for (const r of redirects) exists.add(r.from);
  let broken = 0;
  for (const page of pages) {
    const html = readFileSync(page, "utf8");
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      const target = m[1].replace(/\/$/, "") || "/";
      if (/^\/(_next|images|brand|favicon|sitemaps)/.test(target) || /\.[a-z0-9]+$/.test(target)) continue;
      if (!exists.has(target)) { broken++; if (broken <= 20) add("high", "links", `Link interno partido ${target} em ${page.replace(".next/server/app", "")}`); }
    }
  }
  if (!broken) add("info", "links", `Sem links internos partidos em ${pages.length} páginas`);
}

// 8. End-to-end, accessibility, SEO, i18n and privacy tests (fixture content build)
if (args.has("--e2e") || process.env.CI) run("e2e + a11y", "npx playwright test --trace off");
else add("low", "e2e + a11y", "Não executado (use npm run check -- --e2e)");

// Report
const order = ["critical", "high", "medium", "low", "info"];
const label = { critical: "CRÍTICO", high: "ALTO", medium: "MÉDIO", low: "BAIXO", info: "INFO" };
console.log("\n══════════ Relatório de segurança e qualidade ══════════");
for (const s of order) for (const f of findings.filter((x) => x.severity === s)) console.log(`[${label[s]}] ${f.stage}: ${f.message}`);
const blocking = findings.filter((f) => f.severity === "critical" || f.severity === "high").length;
console.log(`\n${blocking ? `✕ ${blocking} problema(s) crítico(s)/alto(s).` : "✓ Sem problemas críticos ou altos."} Testes automáticos não garantem que o site é totalmente seguro.`);
process.exit(blocking ? 1 : 0);
