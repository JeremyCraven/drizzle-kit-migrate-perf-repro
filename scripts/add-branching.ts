// Adds multi-parent `prevIds` entries to a handful of snapshots, simulating
// branching points introduced by cross-branch rebases. These branching points
// are what trigger drizzle-kit's pairwise `diffSnapshots` cost during
// commutativity checking — without them the DAG is a flat chain and the
// expensive code path is mostly skipped.

import fs from "node:fs";
import path from "node:path";

const drizzleDir = "drizzle";
const dirs = fs
  .readdirSync(drizzleDir)
  .filter((d) => fs.statSync(path.join(drizzleDir, d)).isDirectory())
  .sort();

if (dirs.length < 20) {
  console.error(`only ${dirs.length} migrations found — run regen-migrations first`);
  process.exit(1);
}

// A handful of branching points, evenly spread, simulates a real chain that
// went through a few cross-branch rebases. Each adds 2 extra parents → 3-way
// merge points where drizzle-kit pairwise-diffs the parents.
const branchPoints = [14, 28, 42, 55, 67].filter((i) => i < dirs.length);

let added = 0;
for (const bp of branchPoints) {
  const snapPath = path.join(drizzleDir, dirs[bp], "snapshot.json");
  const snap = JSON.parse(fs.readFileSync(snapPath, "utf8"));
  const extras = [3, 6].map((offset) => {
    const idx = bp - offset;
    return JSON.parse(
      fs.readFileSync(path.join(drizzleDir, dirs[idx], "snapshot.json"), "utf8"),
    ).id as string;
  });
  for (const id of extras) {
    if (!snap.prevIds.includes(id)) {
      snap.prevIds.push(id);
      added++;
    }
  }
  fs.writeFileSync(snapPath, `${JSON.stringify(snap, null, 2)}\n`);
  console.log(
    `${dirs[bp]}: prevIds now ${snap.prevIds.length} (${snap.prevIds.join(", ")})`,
  );
}

console.log(`added ${added} extra parent links across ${branchPoints.length} branching points`);
