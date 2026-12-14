import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { LanceIndex } from "../../../../dist/src/retrieval/lance-index.js";

const [mode, directory, ...extra] = process.argv.slice(2);
assert(["seed", "reopen"].includes(mode) && directory && !extra.length,
  "Usage: node probe-lance-upgrade.mjs <seed|reopen> <temporary data directory>");
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const manifest = join(dirname(require.resolve("@lancedb/lancedb")), "..", "package.json");
const { name, version } = JSON.parse(await readFile(manifest, "utf8"));
assert.equal(name, "@lancedb/lancedb");
const index = new LanceIndex(directory);
const profile = "company";
const identity = "fixture:embedding:2";
const original = { id: "original", profile, revisionId: "original-revision", text: "Inspect the pressure gauge.", heading: "Inspection" };
const added = { id: "added", profile, revisionId: "added-revision", text: "Calibrate the intake sensor.", heading: "Calibration" };
try {
  if (mode === "seed") {
    await index.addText([original]);
    await index.addVectors(identity, [original], [[1, 0]]);
  }
  assert.deepEqual(await index.keywordIds("pressure gauge", 5, profile, [original.id]), [original.id]);
  assert.deepEqual(await index.vectorIds(identity, [1, 0], 5, profile, [original.id]), [original.id]);
  if (mode === "reopen") {
    await index.addText([added]);
    await index.addVectors(identity, [added], [[0, 1]]);
    assert.deepEqual(await index.keywordIds("intake sensor", 5, profile, [original.id, added.id]), [added.id]);
    assert.deepEqual(await index.vectorIds(identity, [0, 1], 5, profile, [added.id]), [added.id]);
    assert.deepEqual(await index.keywordIds("pressure gauge", 5, profile, [original.id, added.id]), [original.id]);
    assert.deepEqual(await index.vectorIds(identity, [1, 0], 5, profile, [original.id]), [original.id]);
  }
  console.log(JSON.stringify({ version, mode, full_text: "pass", vectors: "pass" }, null, 2));
} finally {
  await index.close();
}
