import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ALLOWED_SOURCE_PREFIXES = [
  "src/lib/api/mock-client.ts",
  "src/lib/api/mock-disabled.ts",
  "src/mocks/",
];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

const errors = [];

// 1. Static source check: production pages/components must never import fixtures
for (const file of walk("src")) {
  if (!/\.(ts|tsx|js|jsx|mjs)$/.test(file)) continue;
  const rel = relative(process.cwd(), file).replace(/\\/g, "/");
  if (ALLOWED_SOURCE_PREFIXES.some((prefix) => rel.startsWith(prefix))) continue;

  const content = readFileSync(file, "utf8");
  if (/from\s+["'](@fixtures\/|\.\.?\/.*fixtures\/)/.test(content)) {
    errors.push(`Forbidden fixture import in ${rel}`);
  }
}

// 2. Build artifact check when API_MODE=http or NEXT_PUBLIC_API_MODE=http
const isHttpMode =
  process.env.API_MODE === "http" || process.env.NEXT_PUBLIC_API_MODE === "http";
const postBuild = process.argv.includes("--post-build");

if (isHttpMode && postBuild && existsSync(".next")) {
  const buildFiles = [...walk(".next/static"), ...walk(".next/server")].filter((f) =>
    /\.(js|mjs|html)$/.test(f),
  );
  for (const file of buildFiles) {
    const rel = relative(process.cwd(), file).replace(/\\/g, "/");
    const content = readFileSync(file, "utf8");
    if (content.includes("FIXTURES_ARE_NOT_REAL") || content.includes("[SAMPLE] ")) {
      errors.push(`Fixture payload leaked into HTTP build artifact: ${rel}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Fixture isolation check FAILED:");
  for (const err of errors) console.error("  -", err);
  process.exit(1);
}

console.log(
  `Fixture check passed (${isHttpMode ? "HTTP production mode" : "source import guard"}).`,
);
