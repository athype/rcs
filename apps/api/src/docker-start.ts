import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { ensureDatabaseUrl } from "./prisma/database-url";

ensureDatabaseUrl();

if (process.env.PRISMA_AUTO_PUSH === "true") {
  const prismaBin = resolve(__dirname, "..", "node_modules", ".bin", "prisma");
  execFileSync(prismaBin, ["db", "push", "--skip-generate"], {
    stdio: "inherit",
    env: process.env,
  });
}

// oxlint-disable-next-line unicorn/prefer-top-level-await -- CommonJS Docker entrypoint
import("./main").catch((error: unknown) => {
  console.error("Failed to launch API entrypoint", error);
  process.exitCode = 1;
});
