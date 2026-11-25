import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

describe("Guardrail scripts (negative tests)", () => {
  it("forbidden-wording scanner exits non-zero when forbidden text exists", () => {
    const tmpDir = join(process.cwd(), "src", "__tmp_guard_test__");
    mkdirSync(tmpDir, { recursive: true });
    const badFile = join(tmpDir, "bad-copy.ts");
    writeFileSync(badFile, 'export const BAD = "Congratulations, you are eligible now!";\n', "utf8");
    try {
      const res = spawnSync(process.execPath, ["scripts/check-forbidden-wording.mjs"], {
        encoding: "utf8",
      });
      expect(res.status).toBe(1);
      expect(res.stderr + res.stdout).toContain("Forbidden wording check FAILED");
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("fixture-leak guard blocks http builds on fixture import and allows mock mode", () => {
    const tmpDir = join(process.cwd(), "src", "__tmp_fixture_test__");
    mkdirSync(tmpDir, { recursive: true });
    const badFile = join(tmpDir, "bad-import.ts");
    writeFileSync(
      badFile,
      'import { FIXTURE_SCHEMES } from "@fixtures/schemes.fixture";\nexport default FIXTURE_SCHEMES;\n',
      "utf8",
    );
    try {
      const httpRes = spawnSync(process.execPath, ["scripts/check-no-fixtures.mjs", "--http-only"], {
        encoding: "utf8",
        env: { ...process.env, API_MODE: "http", NEXT_PUBLIC_API_MODE: "http" },
      });
      expect(httpRes.status).toBe(1);
      expect(httpRes.stderr + httpRes.stdout).toContain("Forbidden fixture import");

      const mockRes = spawnSync(process.execPath, ["scripts/check-no-fixtures.mjs", "--http-only"], {
        encoding: "utf8",
        env: { ...process.env, API_MODE: "mock", NEXT_PUBLIC_API_MODE: "mock" },
      });
      expect(mockRes.status).toBe(0);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
