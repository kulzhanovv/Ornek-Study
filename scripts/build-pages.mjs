import { cpSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const staged = mkdtempSync(".next-pages-");
try {
  for (const path of ["src", "public", "package.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs"]) {
    cpSync(path, resolve(staged, path), { recursive: true });
  }
  for (const path of ["api", "account", "brand", ...["lab", "library", "notebook"].map(kind => "workspace/" + kind + "/[id]")]) {
    rmSync(resolve(staged, "src/app", path), { recursive: true });
  }
  const result = spawnSync(process.execPath, [resolve("node_modules/next/dist/bin/next"), "build", "--webpack"], {
    cwd: staged, stdio: "inherit",
    env: { ...process.env, ORNEK_GITHUB_PAGES: "1", NEXT_PUBLIC_ORNEK_GUEST: "1" },
  });
  if (result.status !== 0) process.exitCode = result.status || 1;
  else {
    rmSync(resolve("out"), { recursive: true, force: true });
    renameSync(resolve(staged, "out"), resolve("out"));
  }
} finally {
  rmSync(staged, { recursive: true });
}
