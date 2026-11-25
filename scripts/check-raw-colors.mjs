import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ALLOWED_FILES = new Set(["src/styles/tokens.css", "src/lib/tokens.ts"]);
const HEX_REGEX = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

function walk(dir) {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

const errors = [];

for (const dir of ["src/app", "src/components", "src/features"]) {
  for (const file of walk(dir)) {
    if (!/\.(ts|tsx|css)$/.test(file)) continue;
    const rel = relative(process.cwd(), file).replace(/\\/g, "/");
    if (ALLOWED_FILES.has(rel)) continue;
    const content = readFileSync(file, "utf8");
    const matches = content.match(HEX_REGEX);
    if (matches) {
      errors.push(`${rel}: raw hex color(s) ${matches.join(", ")} — use design tokens instead`);
    }
  }
}

if (errors.length > 0) {
  console.error("Raw color check FAILED:");
  for (const err of errors) console.error("  -", err);
  process.exit(1);
}

console.log("Raw color check passed.");
