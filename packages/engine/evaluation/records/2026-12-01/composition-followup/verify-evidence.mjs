import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { queryScopeScores } from "../../../../dist/src/evaluation/query-scope-metrics.js";
import { scoreQueryScope } from "../../../../dist/src/evaluation/query-scope.js";
import { scopeCompositionCases, scopeCompositionDocuments } from "../../../../dist/src/evaluation/scope-composition-cases.js";
import { scopeContrasts } from "../../../../dist/src/evaluation/scope-contrast-cases.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { countTokens } from "../../../../dist/src/tokenizer.js";

const [directory, flag, ...extra] = process.argv.slice(2);
assert(directory && (!flag || flag === "--record") && !extra.length,
  "Usage: node verify-evidence.mjs <thirteen-corpus directory> [--record]");
const file = (name) => new URL(name, import.meta.url);
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const sha = (value) => createHash("sha256").update(value).digest("hex");
const digest = (value) => sha(JSON.stringify(value));
const stable = ({ component_wall_ms, ...row }) => row;
const hashReport = (report) => digest({ ...report, rows: report.rows.map(stable) });
const rowKey = ({ repeat, strategy, mode, id }) => [strategy, mode, repeat, id].join("/");
const modes = ["excerpts", "rules_only"];
const repeats = [0, 1];
const strategies = ["request-coordination", "request-composition"];
const prior = await json(file("../../2026-11-29/coordination-followup/run.json"));
const frozen = await json(file("../../2026-11-29/coordination-followup/checks/admission-probes.json"));
const probes = await json(file("checks/admission-probes.json"));
const record = { fixture_revision: "f1c2a71", source_revision: "c27bec1", corpora: {} };
const evidence = [];

function admissionProbe({ id, query, expected_sources }, documents) {
  return { id, expected_sources,
    coordination_sources: subjectAdmission(query, documents, "coordination").admitted.sort(),
    composition_sources: subjectAdmission(query, documents, "composition").admitted.sort() };
}

assert.deepEqual(scopeCompositionDocuments.slice(0, frozen.documents.length), frozen.documents);
record.preserved_admission_probes = frozen.rows.map((probe) => {
  const scenario = scopeCompositionCases.find(({ id }) => id === probe.id);
  assert.equal(scenario?.query, probe.query);
  assert.deepEqual(scenario.sources, probe.expected_sources);
  const outcome = admissionProbe(probe, frozen.documents);
  assert.deepEqual(outcome.coordination_sources, prior.follow_up.find(({ id }) => id === probe.id).coordination_sources);
  assert.deepEqual(outcome.composition_sources, probe.expected_sources, probe.id);
  return outcome;
});
assert.equal(probes.protocol, "scope-composition-admission-probes-v1");
record.follow_up = probes.rows.map((probe) => admissionProbe(probe, probes.documents));

const priorFiles = [...Object.keys(prior.corpora["scope-coordination"].prior_report_hashes), "coordination-candidates.json"];
for (const corpus of [...Object.keys(prior.corpora), "scope-composition"]) {
  const folder = resolve(directory, corpus);
  const archived = prior.corpora[corpus];
  const read = (name) => json(join(folder, name));
  const [protocol, composition, reports] = await Promise.all([
    read("protocol.json"), read("composition-candidates.json"), Promise.all(priorFiles.map(read)),
  ]);
  assert.equal(protocol.corpus, corpus);
  assert.equal(protocol.repeats, repeats.length);
  assert.equal(protocol.fixture_sha256, digest({ documents: protocol.documents, cases: protocol.cases }));
  assert.equal(composition.protocol, "scope-composition-v1");
  const hashes = Object.fromEntries(priorFiles.map((name, index) => {
    const report = reports[index];
    return [name, name === "results.json" ? digest(report.map(stable)) : name === "summary.json" ? digest(report) : hashReport(report)];
  }));
  if (archived) {
    assert.equal(protocol.fixture_sha256, archived.fixture_sha256);
    assert.deepEqual(hashes, { ...archived.prior_report_hashes, "coordination-candidates.json": archived.report_sha256 }, corpus);
  } else {
    assert.deepEqual(protocol.documents, scopeCompositionDocuments);
    assert.deepEqual(protocol.cases, scopeCompositionCases);
  }

  const cases = new Map(protocol.cases.map((scenario) => [scenario.id, scenario]));
  const sources = new Map(protocol.documents.map(({ name, text }) => [name, text]));
  const all = [...reports.at(-1).rows, ...composition.rows];
  const byKey = new Map(all.map((row) => [rowKey(row), row]));
  assert.equal(composition.rows.length, cases.size * modes.length * repeats.length);
  assert.equal(byKey.size, composition.rows.length * strategies.length);
  assert.equal(byKey.size, all.length);
  for (const row of composition.rows) {
    const scenario = cases.get(row.id);
    const { clauses, terms, assertions, admitted } = row;
    assert.equal(row.strategy, "request-composition");
    assert.deepEqual(row.expected_sources, scenario.sources);
    assert.deepEqual({ clauses, terms, assertions, admitted }, subjectAdmission(scenario.query, protocol.documents, "composition"));
    assert.deepEqual(row.actual_sources, row.prepack_sources);
    assert(row.actual_sources.every((source) => admitted.includes(source)));
    for (const { source, quote } of row.evidence) {
      assert.equal(source, "s1/" + basename(source));
      assert(quote.trim() && sources.get(basename(source)).includes(quote));
      assert(row.text.includes('<citation source="' + source + '" at="lines 1-1"/>'));
    }
    for (const clause of clauses) for (const binding of clause.action_bindings ?? []) {
      for (const { source, text, antecedents } of [...binding.assertions, ...(binding.trigger_candidates ?? [])]) {
        const original = sources.get(source);
        assert(text.trim() && original.includes(text));
        for (const antecedent of antecedents ?? []) {
          assert(antecedent.text.trim() && original.indexOf(antecedent.text) >= 0);
          assert(original.indexOf(antecedent.text) < original.lastIndexOf(text));
        }
      }
    }
    const tokens = countTokens(row.text, "o200k_base");
    assert(tokens <= 500 && row.citations_exact && row.cap_passed);
    assert.equal(Number(/ tokens="(\d+)"/.exec(row.text)?.[1]), tokens);
    assert.equal(row.query, terms.join(" ") || "?");
    for (const [field, value] of Object.entries(scoreQueryScope(scenario, row.evidence, protocol.documents))) {
      assert.deepEqual(row[field], value);
    }
    assert.deepEqual(stable(row), { ...stable(byKey.get(rowKey({ ...row, repeat: 0 }))), repeat: row.repeat });
  }

  const scores = modes.flatMap((mode) => strategies.map((strategy) => ({ mode, strategy,
    ...queryScopeScores(all.filter((row) => row.mode === mode && row.strategy === strategy)) })));
  assert.deepEqual(composition.scores, scores.filter(({ strategy }) => strategy === "request-composition"));
  const pair_scores = corpus === "scope-contrast" ? modes.flatMap((mode) => strategies.map((strategy) => ({ mode, strategy,
    passing_pairs: scopeContrasts.filter(({ id }) => repeats.every((repeat) => [1, 2].every((index) =>
      byKey.get(rowKey({ repeat, strategy, mode, id: id + "-" + index })).precise_correct))).map(({ id }) => id),
  }))) : undefined;
  const outcomes = ({ precise_correct, actual_sources }) => ({ precise_correct, actual_sources });
  const changes = [...cases.keys()].flatMap((id) => {
    const [before, after] = strategies.map((strategy) => {
      const first = outcomes(byKey.get(rowKey({ strategy, mode: modes[0], repeat: 0, id })));
      for (const mode of modes) for (const repeat of repeats) {
        assert.deepEqual(outcomes(byKey.get(rowKey({ strategy, mode, repeat, id }))), first);
      }
      return first;
    });
    return before.precise_correct && after.precise_correct ? [] : [{ id, before, after }];
  });
  const changed = new Set(changes.map(({ id }) => id));
  evidence.push(...composition.rows.filter(({ repeat, id }) => repeat === 0 && (!archived || changed.has(id)))
    .map((row) => ({ corpus, ...stable(row) })));
  record.corpora[corpus] = { fixture_sha256: protocol.fixture_sha256, artifacts: protocol.artifacts,
    prior_report_hashes: hashes, candidate_rows: composition.rows.length, report_sha256: hashReport(composition), scores, pair_scores, changes };
}

const jsonl = evidence.map((row) => JSON.stringify(row)).join("\n") + "\n";
record.evidence_sha256 = sha(jsonl);
for (const [name, contents] of [["run.json", JSON.stringify(record, null, 2) + "\n"], ["composition-evidence.jsonl", jsonl]]) {
  if (flag) await writeFile(file(name), contents, { flag: "wx" });
  else assert.equal(await readFile(file(name), "utf8"), contents);
}
const count = Object.values(record.corpora).reduce((sum, { candidate_rows }) => sum + candidate_rows, 0);
console.log("Verified %d candidate rows, %d verbatim rows, %d prior corpus replays, and %d later probes.",
  count, evidence.length, Object.keys(prior.corpora).length, probes.rows.length);
