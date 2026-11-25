import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const LGD_DIR = join(process.cwd(), "data", "lgd");
const OUT_FILE = join(process.cwd(), "src", "lib", "data", "lgd-districts.generated.json");

if (!existsSync(LGD_DIR)) {
  console.log(
    "No /data/lgd/ directory found. District list stays optional and flagged: incomplete, not official.",
  );
  process.exit(0);
}

const files = readdirSync(LGD_DIR).filter((name) =>
  [".json", ".csv"].includes(extname(name).toLowerCase()),
);

if (files.length === 0) {
  console.log(
    "No .json or .csv official LGD files found in /data/lgd/. District list stays optional and flagged: incomplete, not official.",
  );
  process.exit(0);
}

const byState = new Map();

for (const file of files) {
  const fullPath = join(LGD_DIR, file);
  const raw = readFileSync(fullPath, "utf8");
  const ext = extname(file).toLowerCase();

  if (ext === ".json") {
    const parsed = JSON.parse(raw);
    const rows = Array.isArray(parsed) ? parsed : (parsed.districts ?? []);
    for (const row of rows) {
      const stateCode = String(row.stateCode ?? row.state_code ?? "").trim().toUpperCase();
      const districtCode = String(row.districtCode ?? row.district_code ?? row.lgdCode ?? "").trim();
      const districtName = String(row.districtName ?? row.district_name ?? row.name ?? "").trim();
      if (!stateCode || !districtCode || !districtName) continue;
      if (!byState.has(stateCode)) byState.set(stateCode, []);
      byState.get(stateCode).push({ code: districtCode, name: districtName });
    }
  } else if (ext === ".csv") {
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) continue;
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const stIdx = headers.findIndex((h) => h === "statecode" || h === "state_code");
    const dcIdx = headers.findIndex((h) => h === "districtcode" || h === "district_code" || h === "lgdcode");
    const dnIdx = headers.findIndex((h) => h === "districtname" || h === "district_name" || h === "name");
    if (stIdx === -1 || dcIdx === -1 || dnIdx === -1) continue;
    for (const line of lines.slice(1)) {
      const cols = line.split(",").map((c) => c.trim());
      const stateCode = (cols[stIdx] ?? "").toUpperCase();
      const districtCode = cols[dcIdx] ?? "";
      const districtName = cols[dnIdx] ?? "";
      if (!stateCode || !districtCode || !districtName) continue;
      if (!byState.has(stateCode)) byState.set(stateCode, []);
      byState.get(stateCode).push({ code: districtCode, name: districtName });
    }
  }
}

mkdirSync(join(process.cwd(), "src", "lib", "data"), { recursive: true });
const outObj = Object.fromEntries(
  Array.from(byState.entries()).map(([k, list]) => [
    k,
    Array.from(new Map(list.map((d) => [d.code, d])).values()),
  ]),
);
writeFileSync(OUT_FILE, JSON.stringify({ importedAt: new Date().toISOString(), states: outObj }, null, 2) + "\n", "utf8");
console.log(`Imported LGD districts for ${Object.keys(outObj).length} state(s)/UT(s) into ${OUT_FILE}`);
