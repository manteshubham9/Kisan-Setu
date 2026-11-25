import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const LIMIT_BYTES = 160 * 1024; // 160 KB gzipped hardened target for home route

function collectFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else out.push(full);
  }
  return out;
}

if (!existsSync(".next")) {
  console.error(".next directory not found. Run pnpm build first.");
  process.exit(1);
}

const chunkSet = new Set();

// Check build-manifest.json + rootMainFiles + page client chunks
const buildManifestPath = ".next/build-manifest.json";
if (existsSync(buildManifestPath)) {
  const manifest = JSON.parse(readFileSync(buildManifestPath, "utf8"));
  for (const f of manifest.rootMainFiles ?? []) {
    if (f.endsWith(".js")) chunkSet.add(f);
  }
  for (const f of manifest.pages?.["/"] ?? []) {
    if (f.endsWith(".js")) chunkSet.add(f);
  }
  for (const f of manifest.pages?.["/_app"] ?? []) {
    if (f.endsWith(".js")) chunkSet.add(f);
  }
}

// Check App Router root page client-reference manifest if present
const pageClientManifest = ".next/server/app/page_client-reference-manifest.js";
const appPathsManifest = ".next/server/app/page/app-build-manifest.json";
if (existsSync(appPathsManifest)) {
  const appManifest = JSON.parse(readFileSync(appPathsManifest, "utf8"));
  for (const f of appManifest.pages?.["/page"] ?? []) {
    if (f.endsWith(".js")) chunkSet.add(f);
  }
}
if (existsSync(pageClientManifest)) {
  const raw = readFileSync(pageClientManifest, "utf8");
  const matches = raw.match(/static\/chunks\/[^"']+\.js/g) ?? [];
  for (const m of matches) chunkSet.add(m);
}

// Fallback: inspect .next/static/chunks/app/page-*.js if above sets are sparse
const staticChunksDir = ".next/static/chunks";
if (existsSync(staticChunksDir)) {
  for (const f of collectFiles(staticChunksDir)) {
    const rel = f.replace(/^\.next[\\/]/, "").replace(/\\/g, "/");
    if (
      rel.includes("chunks/main-app") ||
      rel.includes("chunks/webpack") ||
      rel.includes("chunks/turbopack") ||
      rel.includes("chunks/polyfills") ||
      rel.includes("chunks/app/layout") ||
      rel.includes("chunks/app/page")
    ) {
      chunkSet.add(rel);
    }
  }
}

let rawTotal = 0;
let gzipTotal = 0;
const breakdown = [];

for (const rel of [...chunkSet].sort()) {
  const full = join(".next", rel);
  if (!existsSync(full) || !statSync(full).isFile()) continue;
  const buf = readFileSync(full);
  const gz = gzipSync(buf, { level: 9 }).length;
  rawTotal += buf.length;
  gzipTotal += gz;
  breakdown.push({ file: rel, rawKb: (buf.length / 1024).toFixed(1), gzipKb: (gz / 1024).toFixed(1) });
}

mkdirSync(".next/reports", { recursive: true });
console.log("\nHome route JS bundle summary:");
console.table(breakdown);
console.log(
  `Total home JS: ${(rawTotal / 1024).toFixed(2)} KB raw | ${(gzipTotal / 1024).toFixed(2)} KB gzipped (budget <= 160.00 KB)`,
);

if (gzipTotal > LIMIT_BYTES) {
  console.warn(
    `WARNING: Home route gzipped JS (${(gzipTotal / 1024).toFixed(2)} KB) exceeds 160 KB budget.`,
  );
  if (process.env.STRICT_BUNDLE_BUDGET === "true") {
    process.exit(1);
  }
}
