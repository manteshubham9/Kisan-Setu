import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Configurable forbidden wording scanner for en, hi (TODO), mr (TODO).
 * Rejects absolute eligibility/approval/guarantee promises in user-facing strings.
 */
const FORBIDDEN_PATTERNS = {
  en: [
    /\byou are eligible\b/i,
    /\byou['’]re eligible\b/i,
    /\bis guaranteed\b/i,
    /\b100%\s*guaranteed\b/i,
    /\byou are approved\b/i,
  ],
  // TODO(content-steward): add reviewed Devanagari forbidden phrases for hi and mr
  hi: [],
  mr: [],
};

// Keys that explicitly state negations ("Preliminary result... never says you are eligible")
const EXEMPT_KEY_SUFFIXES = [
  "honestyRuleNoGuarantee",
  "forbiddenExample",
  "preliminaryDisclaimer",
  "estimateNotice",
];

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

function scanObject(obj, locale, prefix = "") {
  for (const [k, v] of Object.entries(obj)) {
    if (k === "_meta") continue;
    const keyPath = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") {
      if (EXEMPT_KEY_SUFFIXES.some((s) => keyPath.endsWith(s))) continue;
      for (const rx of FORBIDDEN_PATTERNS[locale] ?? []) {
        if (rx.test(v)) {
          errors.push(`[${locale}] Forbidden phrase (${rx}) at "${keyPath}": "${v}"`);
        }
      }
    } else if (v && typeof v === "object") {
      scanObject(v, locale, keyPath);
    }
  }
}

for (const locale of ["en", "hi", "mr"]) {
  const path = join("messages", `${locale}.json`);
  if (!existsSync(path)) continue;
  const parsed = JSON.parse(readFileSync(path, "utf8"));
  scanObject(parsed, locale);
}

for (const file of walk("src")) {
  if (!/\.(ts|tsx)$/.test(file)) continue;
  if (file.endsWith(".test.ts") || file.endsWith(".test.tsx")) continue;
  const content = readFileSync(file, "utf8");
  const rel = relative(process.cwd(), file).replace(/\\/g, "/");
  for (const rx of FORBIDDEN_PATTERNS.en) {
    if (rx.test(content)) {
      errors.push(`[src] Forbidden phrase (${rx}) in ${rel}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Forbidden wording check FAILED:");
  for (const err of errors) console.error("  -", err);
  process.exit(1);
}

console.log("Forbidden wording check passed (en active; hi/mr TODO for content steward).");
