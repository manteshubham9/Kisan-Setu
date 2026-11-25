import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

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

const en = flattenMessages(JSON.parse(readFileSync(join("messages", "en.json"), "utf8")));
const hi = flattenMessages(JSON.parse(readFileSync(join("messages", "hi.json"), "utf8")));
const mr = flattenMessages(JSON.parse(readFileSync(join("messages", "mr.json"), "utf8")));

const allKeys = Array.from(new Set([...en.keys(), ...hi.keys(), ...mr.keys()]));
const rows = [["key", "en", "hi", "mr", "reviewer", "status"].join(",")];

for (const key of allKeys) {
  const row = [
    key,
    en.get(key) ?? "",
    hi.get(key) ?? "",
    mr.get(key) ?? "",
    "",
    "DRAFT - NEEDS REVIEW",
  ].map(escapeCsvCell);
  rows.push(row.join(","));
}

const outPath = join("docs", "translations-review.csv");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, rows.join("\n") + "\n", "utf8");
console.log(`Exported ${allKeys.length} translation keys to ${outPath}`);
