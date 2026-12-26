import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { decide, sharcFixtures } from "../prerequisite-followup/sharc-fixtures.mjs";
import { groups, replay, sha, summarize } from "../prerequisite-followup/sharc-packing.mjs";

const [dev, test, train, flag, ...extra] = process.argv.slice(2);
assert(dev && test && train && (!flag || flag === "--original") && !extra.length,
  "Usage: node probe-sharc-losses.mjs <dev> <test> <train> [--original]");
const inputs = await sharcFixtures(dev, test, train);
const reference = flag ? "../prerequisite-followup/checks/sharc-packing.json" : "checks/sharc-packing.json";
const prior = JSON.parse(await readFile(new URL(reference, import.meta.url)));
const digest = (value) => sha(JSON.stringify(value));
const count = (items, where) => items.filter(where).length;

// Identify competing sources by intervention. Winning a group does not
// imply that the winner alone suppresses a particular relevant document.
function competition({ query, documents, sources }, admission, target) {
  const select = (subset) => subjectAdmission(query, subset, "prerequisite");
  const isolated = select(documents.filter((doc) => doc.name === target));
  if (!isolated.admitted.includes(target)) return { admitted_alone: false };
  const suppresses = (docs) => !select(docs).admitted.includes(target);
  const rivals = documents.filter(({ name }) => name !== target);
  const sufficient = rivals.filter((rival) => suppresses(documents.filter((doc) => doc.name === target || doc === rival)));
  const necessary = rivals.filter((rival) => !suppresses(documents.filter((doc) => doc !== rival)));
  const restored = !suppresses(documents.filter((doc) => !sufficient.includes(doc)));
  const subjects = (trace) => trace.clauses.flatMap((clause) => clause.subjects.map(({ selection, anchors, admitted }) =>
    ({ selection, anchors, admitted })));
  return { admitted_alone: true, isolated: subjects(isolated), grouped: subjects(admission),
    sufficient: sufficient.map(({ name }) => name), necessary: necessary.map(({ name }) => name),
    restored_without_sufficient: restored, irrelevant_rivals: sufficient.filter(({ name }) => !sources.includes(name)).map(({ name }) => name) };
}

// These label-aware interventions are diagnostics after ranking and scoring.
// They never supply a decision to any retrieval or admission strategy.
function inspect({ scenario, results, admission, ranked, repack }) {
  const { sources, documents, query } = scenario;
  assert.deepEqual(ranked.toSorted(), results.engine.prepack);
  for (const doc of documents) {
    assert.equal(ranked.includes(doc.name), decide(query, doc.text).admitted.lexical);
  }
  const checked = (allow) => {
    const result = repack(allow);
    assert.equal(result.inexact, 0);
    return result;
  };
  const selection = results.prerequisite.prepack_missing.filter((name) => ranked.includes(name))
    .map((source) => ({ source, ...competition(scenario, admission, source) }));
  const packing = [];
  for (const [strategy, result] of Object.entries(results)) {
    assert.equal(result.inexact, 0);
    const affected = result.missing.filter((source) => result.prepack.includes(source));
    if (!affected.length) continue;
    const relevant = checked((name) => sources.includes(name) && result.prepack.includes(name));
    for (const source of affected) {
      const alone = checked((name) => name === source);
      const restored = result.prepack.filter((other) => other !== source && !checked((name) =>
        result.prepack.includes(name) && name !== other).missing.includes(source));
      packing.push({ strategy, source, partial: result.actual.includes(source), complete_alone: !alone.missing.includes(source),
        complete_without_irrelevant: !relevant.missing.includes(source), restored_by_removing_one: restored });
    }
  }
  return { ranked, selection, packing };
}

function breakdown(rows, strategy) {
  const required = rows.flatMap((row) => row.sources);
  const positives = rows.filter((row) => row.sources.length);
  const result = (row) => row.results[strategy];
  const absent = positives.flatMap((row) => row.results.engine.prepack_missing);
  const removed = positives.flatMap((row) => result(row).prepack_missing.filter((name) => row.diagnostics.ranked.includes(name)));
  const packing = positives.flatMap((row) => row.diagnostics.packing.filter((item) => item.strategy === strategy));
  const affected = positives.filter((row) => row.diagnostics.packing.some((item) => item.strategy === strategy));
  const complete = positives.reduce((sum, row) => sum + row.sources.length - result(row).missing.length, 0);
  assert.equal(complete + absent.length + removed.length + packing.length, required.length);
  const before = count(positives, (row) => row.results.engine.prepack_missing.length);
  const after = count(positives, (row) => result(row).prepack_missing.length);
  const final = count(positives, (row) => result(row).missing.length);
  return {
    questions: { total: positives.length, missing_at_ranking: before, first_incomplete_at_admission: after - before,
      first_incomplete_at_packing: final - after, complete: positives.length - final },
    required_sources: { total: required.length, missing_at_ranking: absent.length, rejected_after_ranking: removed.length,
      omitted_entirely: count(packing, (item) => !item.partial), partially_exported: count(packing, (item) => item.partial), complete },
    packing_probes: { affected_questions: affected.length, affected_sources: packing.length,
      complete_alone: count(packing, (item) => item.complete_alone),
      complete_without_irrelevant: count(packing, (item) => item.complete_without_irrelevant),
      restored_by_removing_one: count(packing, (item) => item.restored_by_removing_one.length) },
  };
}

const report = { protocol: "sharc-grouped-losses-v1", repeats: 2, max_tokens: 500, results: {} };
for (const [split, { split_sha256, rows }] of Object.entries(inputs)) {
  const scenarios = groups(rows);
  const ids = new Map(rows.map(({ question, snippet, utterance_id }) => [digest([question, snippet]), utterance_id]));
  assert.deepEqual(prior.inputs[split], { split_sha256, pairs: rows.length, questions: scenarios.length, groups_sha256: digest(scenarios) });
  const details = new Map();
  const scores = {};
  for (const mode of ["excerpts", "rules_only"]) {
    const first = await replay(scenarios, mode === "rules_only", false, { inspect });
    const repeat = await replay(scenarios, mode === "rules_only", true, { inspect });
    assert.deepEqual(first, repeat);
    const baseline = first.map(({ diagnostics, ...row }) => row);
    const frozen = prior.results[split][mode];
    assert.equal(digest(baseline), frozen.rows_sha256);
    assert.equal(digest(baseline), frozen.reversed_rows_sha256);
    assert.deepEqual(summarize(baseline).strategies, frozen.strategies);
    scores[mode] = { baseline_sha256: digest(baseline), traced_sha256: digest(first),
      stages: Object.fromEntries(Object.keys(frozen.strategies).map((key) => [key, breakdown(first, key)])) };

    for (const [i, { question_sha256, sources, results, diagnostics }] of first.entries()) {
      if (!Object.values(results).some(({ missing }) => missing.length)) continue;
      const { documents, query } = scenarios[i];
      const entry = details.get(question_sha256) ?? { question_sha256,
        utterance_ids: Object.fromEntries(documents.map(({ name, text }) => [name, ids.get(digest([query, text]))])),
        sources, modes: {} };
      const { ranked, selection, packing } = diagnostics;
      const lost = !results.engine.missing.length && results.prerequisite.missing.length > 0;
      if (selection.length) {
        if (entry.selection) assert.deepEqual(entry.selection, selection);
        entry.selection = selection;
      }
      const identical = Map.groupBy(packing, ({ strategy, ...outcome }) => JSON.stringify(outcome));
      entry.modes[mode] = { ranked, lost_complete_positive: lost, missing_at_ranking: results.engine.prepack_missing,
        prerequisite_prepack: results.prerequisite.prepack, packing: [...identical].map(([outcome, items]) =>
          ({ ...JSON.parse(outcome), strategies: items.map((item) => item.strategy) })) };
      details.set(question_sha256, entry);
    }
    console.error(split, mode, scores[mode].stages.prerequisite.questions);
  }
  const failures = [...details.values()];
  const displaced = failures.flatMap((row) => row.selection ?? []).filter((item) => item.admitted_alone);
  const rivals = displaced.flatMap((item) => item.sufficient);
  report.results[split] = { ...scores,
    competition: { displaced_sources: displaced.length, sufficient_pairs: rivals.length,
      irrelevant_rivals_in_pairs: displaced.flatMap((item) => item.irrelevant_rivals).length,
      restored_by_removing_one: count(displaced, (item) => item.necessary.length),
      restored_without_sufficient: count(displaced, (item) => item.restored_without_sufficient) }, failures };
}
console.log(JSON.stringify(report, null, 2));
