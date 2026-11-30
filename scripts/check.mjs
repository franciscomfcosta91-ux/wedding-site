#!/usr/bin/env node
/**
 * Security and quality gate: `npm run check` (add `-- --e2e` for browser tests).
 * Runs every stage, prints a severity-classified report, exits non-zero on
 * any Critical/High finding. Passing checks do NOT mean the app is secure.
 */
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const args = new Set(process.argv.slice(2));
const findings = [];
const add = (severity, stage, message) => findings.push({ severity, stage, message });

function run(stage, cmd, severity = "high") {
  process.stdout.write(`\n▶ ${stage}: ${cmd}\n`);
  const r = spawnSync(cmd, { shell: true, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  if (r.status !== 0) add(severity, stage, `Falhou (${cmd})`);
  else add("info", stage, "OK");
  return r.status === 0;
}

function walk(dir, out = []) {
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
  const declared = new Set([...example.matchAll(/^([A-Z0-9_]+)=/gm)].map((m) => m[1]));
  const used = new Set();
  for (const f of walk("src").filter((f) => /\.(ts|tsx)$/.test(f))) {
    for (const m of readFileSync(f, "utf8").matchAll(/process\.env\.([A-Z0-9_]+)/g)) used.add(m[1]);
  }
  for (const v of used) if (!declared.has(v) && v !== "NODE_ENV" && v !== "CI") add("medium", "env", `${v} é usada no código mas não está em .env.example`);
  for (const v of declared) {
    if (/^NEXT_PUBLIC_/.test(v) && /(SECRET|SERVICE_ROLE|PRIVATE|PASSWORD|API_KEY)/.test(v)) add("critical", "env", `${v}: um segredo nunca pode ter o prefixo NEXT_PUBLIC_`);
  }
  if (process.env.NODE_ENV === "production" || args.has("--production")) {
    for (const v of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "CRON_SECRET"]) {
      if (!process.env[v]) add("high", "env", `${v} não está definida para produção`);
    }
    if (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.startsWith("https://")) add("high", "env", "NEXT_PUBLIC_SITE_URL deve usar https em produção");
  }
  add("info", "env", "Validação de variáveis concluída");
})();

// 2. Secret detection in tracked files
(() => {
  const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean).filter((f) => !/package-lock\.json$|\.(png|jpg|ico|woff2?)$/.test(f));
  const patterns = [
    [/eyJhbGciOi[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, "JWT (possível chave Supabase)"],
    [/sk-(proj-|ant-)?[A-Za-z0-9_-]{20,}/, "Chave de API (OpenAI/Anthropic)"],
    [/AKIA[0-9A-Z]{16}/, "Chave AWS"],
    [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, "Chave privada"],
    [/^(SUPABASE_SERVICE_ROLE_KEY|CRON_SECRET|AI_API_KEY)=.+$/m, "Segredo com valor num ficheiro versionado"],
  ];
  let hits = 0;
  for (const f of files) {
    if (!existsSync(f)) continue;
    const text = readFileSync(f, "utf8");
    for (const [re, label] of patterns) if (re.test(text)) { hits++; add("critical", "secrets", `${label} em ${f}`); }
  }
  for (const f of files) if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".env.example")) add("critical", "secrets", `Ficheiro .env versionado: ${f}`);
  if (!hits) add("info", "secrets", "Nenhum segredo detetado nos ficheiros versionados");
})();

// 3. Static checks and tests
run("typecheck", "npx next typegen && npx tsc --noEmit");
run("lint", "npx eslint");
run("unit tests", "npx vitest run");

// 4. Database migrations and RLS (requires a throwaway PostgreSQL)
if (process.env.DATABASE_URL) run("database + RLS", "scripts/verify-db.sh", "critical");
else add("medium", "database + RLS", "Não executado: defina DATABASE_URL para uma base PostgreSQL descartável");

// 5. Dependency vulnerabilities
(() => {
  const r = spawnSync("npm audit --omit=dev --audit-level=high --json", { shell: true, encoding: "utf8" });
  try {
    const j = JSON.parse(r.stdout);
    const v = j.metadata?.vulnerabilities ?? {};
    if ((v.critical ?? 0) > 0) add("critical", "npm audit", `${v.critical} vulnerabilidades críticas`);
    if ((v.high ?? 0) > 0) add("high", "npm audit", `${v.high} vulnerabilidades altas`);
    if ((v.moderate ?? 0) > 0) add("medium", "npm audit", `${v.moderate} vulnerabilidades moderadas`);
    if (!v.critical && !v.high) add("info", "npm audit", "Sem vulnerabilidades altas/críticas em produção");
  } catch {
    add("low", "npm audit", "Não foi possível consultar o registo npm (rede?)");
  }
})();

// 6. Production build
const built = run("build", "npx next build", "critical");

// 7. Client bundle must not contain server secrets
if (built) {
  const files = walk(".next/static").filter((f) => f.endsWith(".js"));
  const names = ["SUPABASE_SERVICE_ROLE_KEY", "CRON_SECRET", "AI_API_KEY", "service_role"];
  const values = ["SUPABASE_SERVICE_ROLE_KEY", "CRON_SECRET", "AI_API_KEY"].map((k) => process.env[k]).filter((v) => v && v.length > 8);
  let leaks = 0;
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    for (const n of names) if (text.includes(n)) { leaks++; add("critical", "bundle", `"${n}" aparece no bundle do browser: ${f}`); }
    for (const v of values) if (text.includes(v)) { leaks++; add("critical", "bundle", `Valor de segredo no bundle do browser: ${f}`); }
  }
  if (!leaks) add("info", "bundle", `Nenhum segredo nos ${files.length} ficheiros JS do cliente`);
  const maps = walk(".next/static").filter((f) => f.endsWith(".map"));
  if (maps.length) add("low", "bundle", `${maps.length} source maps públicos gerados`);
}

// 8. End-to-end, accessibility, SEO, i18n and authorization tests
if (args.has("--e2e") || process.env.CI) run("e2e + a11y", "npx playwright test --trace off");
else add("low", "e2e + a11y", "Não executado (use npm run check -- --e2e)");

// Report
const order = ["critical", "high", "medium", "low", "info"];
const label = { critical: "CRÍTICO", high: "ALTO", medium: "MÉDIO", low: "BAIXO", info: "INFO" };
console.log("\n══════════ Relatório de segurança e qualidade ══════════");
for (const s of order) for (const f of findings.filter((x) => x.severity === s)) console.log(`[${label[s]}] ${f.stage}: ${f.message}`);
const blocking = findings.filter((f) => f.severity === "critical" || f.severity === "high").length;
console.log(`\n${blocking ? `✕ ${blocking} problema(s) crítico(s)/alto(s).` : "✓ Sem problemas críticos ou altos."} Testes automáticos não garantem que a aplicação é totalmente segura.`);
process.exit(blocking ? 1 : 0);
