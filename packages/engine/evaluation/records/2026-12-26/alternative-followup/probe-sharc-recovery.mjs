import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { sharcFixtures } from "../prerequisite-followup/sharc-fixtures.mjs";
import { groups, replay, sha, summarize } from "../prerequisite-followup/sharc-packing.mjs";

const [phase, snapshot, dev, test, train, ...extra] = process.argv.slice(2);
assert(["before", "after"].includes(phase) && snapshot && dev && test && train && !extra.length,
  "Usage: node probe-sharc-recovery.mjs <before|after> <snapshot> <dev> <test> <train>");
const inputs = await sharcFixtures(dev, test, train);
const prior = JSON.parse(await readFile(new URL("../prerequisite-followup/checks/sharc-packing.json", import.meta.url)));
const baseline = phase === "before" ? {} : JSON.parse(await readFile(snapshot, "utf8"));
const digest = (value) => sha(JSON.stringify(value));
const report = { protocol: "sharc-excerpt-recovery-v1", repeats: 2, max_tokens: 500, results: {} };

function inspect({ scenario, responses }) {
  return Object.fromEntries(Object.entries(responses).map(([key, { brief, status, text }]) => {
    const excerpts = brief.permitted_excerpts.map(({ citation, text }) => {
      const name = basename(citation.source);
      const start = scenario.documents.find((doc) => doc.name === name).text.indexOf(text);
      assert(start >= 0);
      return { name, start, end: start + text.length };
    });
    assert.equal(Number(/ omitted="(\d+)"/u.exec(text)?.[1]), status.omittedItems);
    assert.equal(brief.context_text, text);
    assert.deepEqual(brief.status, status);
    return [key, { omitted: status.omittedItems, excerpts }];
  }));
}

function compare(before, after, scenarios, mode) {
  const changes = [];
  assert.equal(before.length, after.length);
  for (const [index, row] of after.entries()) {
    const original = before[index];
    const question = row.question_sha256;
    assert.equal(question, original.question_sha256);
    assert.deepEqual(row.sources, original.sources);
    assert.deepEqual(Object.keys(row.results), Object.keys(original.results));
    for (const [key, result] of Object.entries(row.results)) {
      const old = original.results[key];
      assert.equal(result.inexact, 0);
      assert.deepEqual(result.prepack, old.prepack);
      assert.deepEqual(result.actual, old.actual);
      assert(result.missing.every((name) => old.missing.includes(name)));
      assert(result.incomplete <= old.incomplete);
      assert(!old.exact || result.exact);
      if (result.xml_sha256 === old.xml_sha256) {
        assert.deepEqual(result, old);
        continue;
      }
      assert.equal(mode, "excerpts");
      const first = original.diagnostics[key], current = row.diagnostics[key];
      assert(current.omitted < first.omitted);
      const order = ({ excerpts }) => [...new Set(excerpts.map(({ name }) => name))];
      assert.deepEqual(order(first), order(current));
      const source = (name) => scenarios[index].documents.find((doc) => doc.name === name).text;
      for (const { name, start, end } of first.excerpts) {
        const snippet = source(name);
        assert(current.excerpts.some((item) => item.name === name &&
          snippet.slice(item.start, item.end).includes(snippet.slice(start, end))));
      }
      const recovered = old.missing.filter((name) => !result.missing.includes(name));
      changes.push({ question_sha256: question, strategy: key, recovered,
        completed: old.missing.length > 0 && !result.missing.length, exact_gain: !old.exact && result.exact,
        tokens: [old.tokens, result.tokens], omitted: [first.omitted, current.omitted] });
    }
  }
  return changes;
}

for (const [split, { split_sha256, rows }] of Object.entries(inputs)) {
  const scenarios = groups(rows);
  assert.deepEqual(prior.inputs[split], { split_sha256, pairs: rows.length, questions: scenarios.length, groups_sha256: digest(scenarios) });
  if (phase === "before") baseline[split] = {};
  report.results[split] = {};
  for (const mode of ["excerpts", "rules_only"]) {
    const first = await replay(scenarios, mode === "rules_only", false, { inspect });
    const repeat = await replay(scenarios, mode === "rules_only", true, { inspect });
    assert.deepEqual(first, repeat);
    if (phase === "before") baseline[split][mode] = first;
    const previous = baseline[split][mode];
    const original = previous.map(({ diagnostics, ...row }) => row);
    assert.equal(digest(original), prior.results[split][mode].rows_sha256);
    const changes = compare(previous, first, scenarios, mode);
    report.results[split][mode] = { before_sha256: digest(previous), after_sha256: digest(first),
      ...summarize(first), changes };
    console.error(phase, split, mode, changes.length, "changed,", changes.filter((row) => row.completed).length, "completed");
  }
}
if (phase === "before") await writeFile(snapshot, JSON.stringify(baseline), { flag: "wx", mode: 0o600 });
else console.log(JSON.stringify(report, null, 2));
