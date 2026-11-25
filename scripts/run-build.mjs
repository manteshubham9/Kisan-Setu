import { spawnSync } from "node:child_process";

function run(cmd, args) {
  const res = spawnSync(cmd, args, {
    stdio: "inherit",
    env: process.env,
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

run(process.execPath, ["scripts/check-no-fixtures.mjs", "--http-only"]);
run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
run(process.execPath, ["scripts/check-no-fixtures.mjs", "--http-only", "--post-build"]);
run(process.execPath, ["scripts/build-sw.mjs"]);
run(process.execPath, ["scripts/measure-bundle.mjs"]);
