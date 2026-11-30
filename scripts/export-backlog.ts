/** Writes docs/BACKLOG.md from src/content/backlog.ts (run: npx tsx scripts/export-backlog.ts). */
import { writeFileSync } from "node:fs";
import { backlogRows } from "../src/content/backlog";

const rows = backlogRows().sort((a, b) => a.priority - b.priority || a.cluster.localeCompare(b.cluster) || a.lang.localeCompare(b.lang));
const esc = (s: string) => s.replace(/\|/g, "\\|");
const lines = [
  "# Editorial backlog",
  "",
  `${rows.length} proposed topic versions. Keyword suggestions are editorial hypotheses: **no search volumes, difficulty or competition data are included** — add real research data when available. Source of truth: \`src/content/backlog.ts\`.`,
  "",
  "| P | Lang | Market | Cluster | Title | Intent | Primary keyword | Secondary | Tools | Monetisation | Required sources |",
  "|---|---|---|---|---|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.priority} | ${r.lang} | ${esc(r.market)} | ${r.cluster} | ${esc(r.title)} | ${r.search_intent} | ${esc(r.primary_keyword)} | ${esc(r.secondary_keywords.join(", "))} | ${r.related_tools.join(", ")} | ${r.monetization.join(", ")} | ${esc(r.required_sources)} |`),
  "",
];
writeFileSync("docs/BACKLOG.md", lines.join("\n"));
console.log(`docs/BACKLOG.md: ${rows.length} rows`);
