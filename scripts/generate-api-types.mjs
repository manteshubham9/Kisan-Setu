import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import openapiTS, { astToString } from "openapi-typescript";

const specUrl = new URL("../openapi/openapi.yaml", import.meta.url);
const outFile = resolve("src/lib/api/generated/schema.d.ts");

mkdirSync(dirname(outFile), { recursive: true });
const specRaw = readFileSync(specUrl, "utf8");
const ast = await openapiTS(specRaw);
const output = astToString(ast);
writeFileSync(outFile, output, "utf8");

console.log("Generated OpenAPI TypeScript types at src/lib/api/generated/schema.d.ts");
