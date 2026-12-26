import assert from "node:assert/strict";
import { sharcFixtures } from "./sharc-fixtures.mjs";
import { groups, replay, sha, summarize } from "./sharc-packing.mjs";

const [dev, test, train, ...extra] = process.argv.slice(2);
assert(dev && test && train && !extra.length, "Usage: node probe-sharc-packing.mjs <dev> <test> <train>");
const inputs = await sharcFixtures(dev, test, train);

const report = { protocol: "sharc-grouped-packing-v1", node: process.version, platform: process.platform,
  repeats: 2, max_tokens: 500, inputs: {}, results: {} };
for (const [split, { split_sha256, rows }] of Object.entries(inputs)) {
  const scenarios = groups(rows);
  report.inputs[split] = { split_sha256, pairs: rows.length, questions: scenarios.length, groups_sha256: sha(JSON.stringify(scenarios)) };
  report.results[split] = {};
  for (const mode of ["excerpts", "rules_only"]) {
    const first = await replay(scenarios, mode === "rules_only", false);
    const repeat = await replay(scenarios, mode === "rules_only", true);
    const changes = first.filter((row, index) => JSON.stringify(row) !== JSON.stringify(repeat[index]));
    report.results[split][mode] = { ...summarize(first), rows_sha256: sha(JSON.stringify(first)),
      reversed_rows_sha256: sha(JSON.stringify(repeat)), changed_questions: changes.map((row) => row.question_sha256),
      ...(changes.length ? { reversed_scores: summarize(repeat) } : {}) };
    console.error(split, mode, scenarios.length, "questions,", changes.length, "repeat changes");
  }
}
console.log(JSON.stringify(report, null, 2));
