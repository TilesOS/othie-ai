import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { decide, sharcFixtures } from "../prerequisite-followup/sharc-fixtures.mjs";
import { groups, replay, sha, summarize } from "../prerequisite-followup/sharc-packing.mjs";

const [dev, test, train, flag, ...extra] = process.argv.slice(2);
assert(dev && test && train && (!flag || flag === "--original") && !extra.length,
  "Usage: node probe-sharc-permission.mjs <dev> <test> <train> [--original]");
const inputs = await sharcFixtures(dev, test, train);
const prior = async (name) => JSON.parse(await readFile(new URL("../prerequisite-followup/checks/" + name, import.meta.url)));
const grouped = flag ? await prior("sharc-packing.json")
  : JSON.parse(await readFile(new URL("checks/sharc-packing.json", import.meta.url)));
const transfer = await prior("sharc-transfer.json");
const original = { ...(await prior("sharc-subject.json")).scores, train: transfer.scores };
const digest = (value) => sha(JSON.stringify(value));
const count = (items, test) => items.filter(test).length;
const actions = (result) => result.clauses.flatMap((clause) => clause.action_bindings ?? []);

function compare({ query, documents, multiword }) {
  const grouped = subjectAdmission(query, documents, "permission");
  const selected = new Set(grouped.admitted);
  const structured = actions(grouped).length > 0;
  const perSource = structured ? selected : new Set(documents.flatMap((doc) =>
    subjectAdmission(query, [doc], "permission").admitted));
  return {
    permission: (name) => selected.has(name),
    permission_multiword: (name) => selected.has(name) && (structured || multiword.has(name)),
    per_source: (name) => perSource.has(name) && (structured || multiword.has(name)),
  };
}

function singlePairs(rows, split) {
  const decisions = rows.map(({ question, snippet, utterance_id, relevant }) => {
    const doc = { name: "sharc.md", text: snippet };
    const { lexical, multiword } = decide(question, snippet).admitted;
    const previous = subjectAdmission(question, [doc], "prerequisite");
    const permission = subjectAdmission(question, [doc], "permission");
    const bindings = actions(permission);
    assert.equal(bindings.length, actions(previous).length);
    const selected = permission.admitted.includes(doc.name);
    return { utterance_id, relevant, lexical, multiword, prerequisite: previous.admitted.length > 0,
      permission: selected, permission_multiword: selected && (bindings.length > 0 || multiword),
      ...(bindings.length ? { structured: { question_sha256: sha(question),
        assertions: bindings.reduce((sum, binding) => sum + binding.assertions.length, 0),
        requested_triggers: bindings.reduce((sum, binding) => sum + (binding.requested_triggers?.length ?? 0), 0) } } : {}) };
  });
  const structured = decisions.filter((row) => row.structured);
  assert.equal(structured.length, original[split].structured_action_pairs);
  if (split === "train") {
    assert.deepEqual(structured.map((row) => row.utterance_id), transfer.scores.structured.map((row) => row.utterance_id));
    assert.deepEqual(structured.map((row) => row.prerequisite), transfer.scores.structured.map((row) => row.prerequisite));
  }
  const strategies = {};
  for (const key of ["lexical", "multiword", "prerequisite", "permission", "permission_multiword"]) {
    const recall = count(decisions, (row) => row.relevant && row[key]);
    const rejected = count(decisions, (row) => !row.relevant && !row[key]);
    if (original[split].strategies[key]) {
      assert.equal(recall, original[split].strategies[key].recall.correct);
      assert.equal(rejected, original[split].strategies[key].no_op.correct);
    }
    strategies[key] = { recall, rejected,
      lost_lexical_positives: decisions.filter((row) => row.relevant && row.lexical && !row[key]).map((row) => row.utterance_id),
      new_irrelevant: decisions.filter((row) => !row.relevant && !row.lexical && row[key]).map((row) => row.utterance_id) };
  }
  return { pairs: decisions.length, relevant: count(decisions, (row) => row.relevant), decisions_sha256: digest(decisions),
    strategies, structured };
}

function changes(rows, key, baseline) {
  const where = (test) => rows.filter((row) => row.sources.length && test(row.results[key], row.results[baseline]));
  const ids = (rows) => rows.map((row) => row.question_sha256);
  return {
    complete_gained: ids(where((a, b) => !a.missing.length && b.missing.length)),
    complete_lost: ids(where((a, b) => a.missing.length && !b.missing.length)),
    exact_gained: ids(where((a, b) => a.exact && !b.exact)),
    exact_lost: ids(where((a, b) => !a.exact && b.exact)),
  };
}

const report = { protocol: "sharc-permission-transfer-v1", repeats: 2, max_tokens: 500, pairs: {}, grouped: {} };
for (const [split, { rows, split_sha256 }] of Object.entries(inputs)) {
  report.pairs[split] = singlePairs(rows, split);
  const scenarios = groups(rows);
  assert.deepEqual(grouped.inputs[split], { split_sha256, pairs: rows.length, questions: scenarios.length, groups_sha256: digest(scenarios) });
  report.grouped[split] = {};
  for (const mode of ["excerpts", "rules_only"]) {
    const first = await replay(scenarios, mode === "rules_only", false, { compare });
    const repeat = await replay(scenarios, mode === "rules_only", true, { compare });
    assert.deepEqual(first, repeat);
    const frozen = grouped.results[split][mode];
    const baseline = first.map(({ results, ...row }) => ({ ...row,
      results: Object.fromEntries(Object.keys(frozen.strategies).map((key) => [key, results[key]])) }));
    assert.equal(digest(baseline), frozen.rows_sha256);
    const summary = summarize(first);
    for (const [key, result] of Object.entries(summary.strategies)) {
      assert.equal(result.inexact_quotes, 0);
      if (frozen.strategies[key]) assert.deepEqual(result, frozen.strategies[key]);
      result.additional_positive_sources = first.filter((row) => row.sources.length).reduce((sum, row) =>
        sum + row.results[key].additional.length, 0);
    }
    const structured = new Set(report.pairs[split].structured.map((row) => row.structured.question_sha256));
    report.grouped[split][mode] = { ...summary, rows_sha256: digest(first),
      per_source_vs_grouped: changes(first, "per_source", "permission_multiword"),
      structured: first.filter((row) => structured.has(row.question_sha256)) };
    console.error(split, mode, "complete / exact / no-op / additional sources on positive questions");
    for (const [key, result] of Object.entries(summary.strategies)) {
      console.error(key, result.complete_after_packing, result.exact_positive, result.no_op, result.additional_positive_sources);
    }
  }
}
console.log(JSON.stringify(report, null, 2));
