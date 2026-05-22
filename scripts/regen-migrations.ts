// Regenerates the entire `drizzle/` migration tree from scratch by repeatedly
// mutating schema.ts and running `drizzle-kit generate`. ~3–5 minutes.
//
// Each iteration touches exactly one rotating table (a single col or index
// added) so per-snapshot size stays close to the baseline ~500 KB throughout,
// matching the topology of a real mature schema rather than ballooning.
//
// MIGRATIONS env var controls how many to produce (default 70).

import { execSync } from "node:child_process";
import fs from "node:fs";

const NUM_MIGRATIONS = parseInt(process.env.MIGRATIONS ?? "70", 10);

fs.rmSync("drizzle", { recursive: true, force: true });
fs.mkdirSync("drizzle");

const run = (cmd: string) =>
  execSync(cmd, { stdio: "inherit", env: { ...process.env, FORCE_COLOR: "0" } });

run(`pnpm tsx scripts/generate-schema.ts --iteration=0`);
run(`pnpm drizzle-kit generate --name=initial`);

for (let i = 1; i < NUM_MIGRATIONS; i++) {
  run(`pnpm tsx scripts/generate-schema.ts --iteration=${i}`);
  run(`pnpm drizzle-kit generate --name=mut_${String(i).padStart(3, "0")}`);
  // Ensure migration timestamps differ
  execSync("sleep 1");
}

console.log(`done: ${NUM_MIGRATIONS} migrations generated`);
