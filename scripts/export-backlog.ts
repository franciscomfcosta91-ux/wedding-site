/** Writes docs/BACKLOG.md from src/content/backlog.ts (run: npx tsx scripts/export-backlog.ts). */
import { writeFileSync } from "node:fs";
import { backlogTopics, categoryDefaults, EDITORIAL_STATUS } from "../src/content/backlog";

const topics = backlogTopics().sort((a, b) => Number(b.launch) - Number(a.launch) || a.priority - b.priority || a.category.localeCompare(b.category));
const esc = (s: string) => s.replace(/\|/g, "\\|");
const byCat = new Map<string, number>();
for (const t of topics) byCat.set(t.category, (byCat.get(t.category) ?? 0) + 1);

const lines = [
  "# Ivory Gazette — editorial backlog",
  "",
  `${topics.length} proposed topics (each with a PT and an EN title). These are **editorial hypotheses**: no search volumes, keyword difficulty or traffic data are included. Add real research data when available. Source of truth: \`src/content/backlog.ts\` (regenerate with \`npx tsx scripts/export-backlog.ts\`).`,
  "",
  "## Allocation",
  "",
  "| Section | Topics | Share |",
  "|---|---|---|",
  ...[...byCat.entries()].map(([k, n]) => `| ${k} | ${n} | ${Math.round((n / topics.length) * 100)}% |`),
  "",
  "## Section defaults (sources, imagery, licensing)",
  "",
  ...Object.entries(categoryDefaults).flatMap(([k, d]) => [`**${k}** — Sources: ${d.sources} Imagery: ${d.imagery} Licensing: ${d.licensing}`, ""]),
  "## Topics",
  "",
  "★ = initial launch collection. P = priority (1 highest). Status: planned · draft · published (folder in `content/articles/`). Type/intent as in the article schema.",
  "",
  "### In progress",
  "",
  "| Status | Folder | English title | Note |",
  "|---|---|---|---|",
  ...Object.entries(EDITORIAL_STATUS).map(([en, s]) => `| ${s.status} | \`${s.key}\` | ${esc(en)} | ${esc(s.note ?? "")} |`),
  "",
  "### All topics",
  "",
  "| ★ | Status | P | Section | English title | Portuguese title | Type | Intent | Lifecycle | Market | Tools | Monetisation |",
  "|---|---|---|---|---|---|---|---|---|---|---|---|",
  ...topics.map((t) => `| ${t.launch ? "★" : ""} | ${t.status} | ${t.priority} | ${t.category} | ${esc(t.titleEn)} | ${esc(t.titlePt)} | ${t.type} | ${t.intent} | ${t.lifecycle} | ${esc(t.market)} | ${t.tools.join(", ")} | ${t.monetisation.join(", ")} |`),
  "",
];
writeFileSync("docs/BACKLOG.md", lines.join("\n"));
console.log(`docs/BACKLOG.md: ${topics.length} topics`);
