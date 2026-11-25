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

  it("fixture-leak guard exits non-zero when a non-mock file imports fixtures", () => {
    const tmpDir = join(process.cwd(), "src", "__tmp_fixture_test__");
    mkdirSync(tmpDir, { recursive: true });
    const badFile = join(tmpDir, "bad-import.ts");
    writeFileSync(
      badFile,
      'import { FIXTURE_SCHEMES } from "@fixtures/schemes.fixture";\nexport default FIXTURE_SCHEMES;\n',
      "utf8",
    );
    try {
      const res = spawnSync(process.execPath, ["scripts/check-no-fixtures.mjs"], {
        encoding: "utf8",
      });
      expect(res.status).toBe(1);
      expect(res.stderr + res.stdout).toContain("Forbidden fixture import");
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
