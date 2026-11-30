/**
 * Runs before every build (npm "prebuild"): validates the whole content
 * library and writes the redirect list read by next.config.ts.
 * Invalid content stops the build with a readable list of problems.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { loadLibrary } from "../src/lib/content/repository";

const lib = loadLibrary();
for (const w of lib.warnings) console.warn(`⚠ ${w}`);
if (lib.errors.length) {
  console.error(`\n✕ Invalid content (${lib.errors.length}):\n- ${lib.errors.join("\n- ")}\n`);
  process.exit(1);
}
const out = join(process.cwd(), ".generated", `${process.env.NEXT_DIST_DIR || ".next"}-redirects.json`.replace(/^\./, ""));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(lib.redirects, null, 2));
const visible = lib.articles.filter((a) => !a.draft).length;
console.log(`✓ Content valid: ${visible} published article versions, ${lib.products.filter((p) => !p.draft).length} published products, ${lib.redirects.length} redirects.`);
