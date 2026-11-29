import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ALL_LOCALES = [
  "en", "hi", "mr",
  "as", "bn", "brx", "doi", "gu", "kn", "ks", "kok", "mai", "ml", "mni",
  "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur",
];

function flattenMessages(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    if (k === "_meta") continue;
    const pathKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") {
      out.set(pathKey, v);
    } else if (v && typeof v === "object") {
      flattenMessages(v, pathKey, out);
    }
  }
  return out;
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const maps = {};
const keySet = new Set();

for (const code of ALL_LOCALES) {
  const filePath = join("messages", `${code}.json`);
  if (!existsSync(filePath)) {
    maps[code] = new Map();
    continue;
  }
  const flat = flattenMessages(JSON.parse(readFileSync(filePath, "utf8")));
  maps[code] = flat;
  for (const k of flat.keys()) keySet.add(k);
}

const allKeys = Array.from(keySet);
const header = ["key", ...ALL_LOCALES, "reviewer", "status"];
const rows = [header.join(",")];

for (const key of allKeys) {
  const row = [
    key,
    ...ALL_LOCALES.map((code) => maps[code].get(key) ?? ""),
    "",
    "DRAFT - NEEDS REVIEW",
  ].map(escapeCsvCell);
  rows.push(row.join(","));
}

const outPath = join("docs", "translations-review.csv");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, rows.join("\n") + "\n", "utf8");
console.log(`Exported ${allKeys.length} keys across ${ALL_LOCALES.length} locales to ${outPath}`);
