import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { queryScopeScores } from "../../../../dist/src/evaluation/query-scope-metrics.js";
import { scoreQueryScope } from "../../../../dist/src/evaluation/query-scope.js";
import { scopeContrasts } from "../../../../dist/src/evaluation/scope-contrast-cases.js";
import { scopeEventConditionCases, scopeEventConditionDocuments } from "../../../../dist/src/evaluation/scope-event-condition-cases.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { countTokens } from "../../../../dist/src/tokenizer.js";

const [directory, flag, ...extra] = process.argv.slice(2);
assert(directory && (!flag || flag === "--record") && !extra.length,
  "Usage: node verify-evidence.mjs <fourteen-corpus directory> [--record]");
const file = (name) => new URL(name, import.meta.url);
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const sha = (value) => createHash("sha256").update(value).digest("hex");
const digest = (value) => sha(JSON.stringify(value));
const stable = ({ component_wall_ms, ...row }) => row;
const reportDigest = (report) => digest({ ...report, rows: report.rows.map(stable) });
const key = ({ id, repeat, mode }) => `${mode}/${repeat}/${id}`;
const modes = ["excerpts", "rules_only"];
const prior = await json(file("../../2026-12-01/composition-followup/run.json"));
const frozen = await json(file("../../2026-12-01/composition-followup/checks/admission-probes.json"));
const probes = await json(file("checks/admission-probes.json"));
const corpusName = "scope-event-condition";
const record = { protocol: "scope-event-condition-v1", fixture_revision: "90f2593", source_revision: "37b414c", corpora: {} };
const evidence = [];

function admissionProbe({ id, query, expected_sources }, documents) {
  return { id, expected_sources,
    composition_sources: subjectAdmission(query, documents, "composition").admitted.toSorted(),
    event_condition_sources: subjectAdmission(query, documents, "event-condition").admitted.toSorted() };
}

assert.deepEqual(scopeEventConditionDocuments.slice(0, frozen.documents.length), frozen.documents);
record.preserved_admission_probes = frozen.rows.map((probe, index) => {
  const scenario = scopeEventConditionCases[index];
  assert.deepEqual([scenario.id, scenario.query, scenario.sources], [probe.id, probe.query, probe.expected_sources]);
  const outcome = admissionProbe(probe, frozen.documents);
  assert.deepEqual(outcome.composition_sources, prior.follow_up.find(({ id }) => id === probe.id).composition_sources, probe.id);
  assert.deepEqual(outcome.event_condition_sources, probe.expected_sources, probe.id);
  return outcome;
});
assert.equal(probes.protocol, "scope-event-condition-admission-probes-v1");
record.follow_up = probes.rows.map((probe) => admissionProbe(probe, probes.documents));

for (const corpus of [...Object.keys(prior.corpora), corpusName]) {
  const archived = prior.corpora[corpus];
  const read = (name) => json(join(directory, corpus, name));
  const [protocol, composition, candidate] = await Promise.all([
    read("protocol.json"), read("composition-candidates.json"), read("event-condition-candidates.json"),
  ]);
  assert.equal(protocol.corpus, corpus);
  assert.equal(protocol.repeats, 2);
  assert.equal(protocol.fixture_sha256, digest({ documents: protocol.documents, cases: protocol.cases }));
  assert.equal(candidate.protocol, record.protocol);
  if (archived) {
    assert.equal(protocol.fixture_sha256, archived.fixture_sha256);
    assert.equal(reportDigest(composition), archived.report_sha256, corpus);
    for (const [name, expected] of Object.entries(archived.prior_report_hashes)) {
      const report = await read(name);
      const actual = name === "results.json" ? digest(report.map(stable)) : name === "summary.json" ? digest(report) : reportDigest(report);
      assert.equal(actual, expected, `${corpus}/${name}`);
    }
  } else {
    assert.deepEqual(protocol.documents, scopeEventConditionDocuments);
    assert.deepEqual(protocol.cases, scopeEventConditionCases);
    record.artifacts = protocol.artifacts;
  }

  const cases = new Map(protocol.cases.map((scenario) => [scenario.id, scenario]));
  const documents = new Map(protocol.documents.map(({ name, text }) => [name, text]));
  const candidateByKey = new Map(candidate.rows.map((row) => [key(row), row]));
  assert.equal(candidate.rows.length, cases.size * modes.length * protocol.repeats);
  assert.equal(candidateByKey.size, candidate.rows.length);

  for (const row of candidate.rows) {
    const scenario = cases.get(row.id);
    const { admitted, assertions, clauses, terms } = row;
    assert.equal(row.strategy, "request-event-condition");
    assert.deepEqual(row.expected_sources, scenario.sources);
    assert.deepEqual({ clauses, terms, assertions, admitted }, subjectAdmission(scenario.query, protocol.documents, "event-condition"));
    assert.deepEqual(row.actual_sources, row.prepack_sources);
    assert(row.actual_sources.every((source) => admitted.includes(source)));
    for (const { source, quote } of row.evidence) {
      assert.equal(source, `s1/${basename(source)}`);
      assert(quote.trim() && documents.get(basename(source)).includes(quote));
      assert(row.text.includes(`<citation source="${source}" at="lines 1-1"/>`));
    }
    for (const clause of clauses) for (const binding of clause.action_bindings ?? []) {
      for (const { source, text, antecedents } of [...binding.assertions, ...(binding.trigger_candidates ?? [])]) {
        const original = documents.get(source);
        assert(text.trim() && original.includes(text));
        for (const antecedent of antecedents ?? []) {
          assert(antecedent.text.trim() && original.includes(antecedent.text));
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
    assert.deepEqual(stable(row), { ...stable(candidateByKey.get(key({ ...row, repeat: 0 }))), repeat: row.repeat });
  }

  const scores = ({ rows }) => modes.map((mode) => ({ mode, strategy: rows[0].strategy,
    ...queryScopeScores(rows.filter((row) => row.mode === mode)) }));
  assert.deepEqual(candidate.scores, scores(candidate));
  assert.deepEqual(composition.scores, scores(composition));
  const exact = candidate.rows.filter(({ precise_correct }) => precise_correct).length;
  record.corpora[corpus] = { fixture_sha256: protocol.fixture_sha256,
    composition_sha256: reportDigest(composition), event_condition_sha256: reportDigest(candidate),
    exact, rows: candidate.rows.length, scores: [...composition.scores, ...candidate.scores] };
  if (corpus === "scope-contrast") record.passing_pairs = modes.map((mode) => ({ mode, ids: scopeContrasts.filter(({ id }) =>
    [0, 1].every((repeat) => [1, 2].every((index) => candidateByKey.get(key({ id: `${id}-${index}`, mode, repeat })).precise_correct)))
    .map(({ id }) => id) }));

  const priorByKey = new Map(composition.rows.map((row) => [key(row), row]));
  evidence.push(...candidate.rows.filter((row) => row.repeat === 0 && (!archived || !row.precise_correct
    || !priorByKey.get(key(row)).precise_correct)).map((row) => ({ corpus, ...stable(row) })));
}

const jsonl = evidence.map((row) => JSON.stringify(row)).join("\n") + "\n";
record.evidence_sha256 = sha(jsonl);
for (const [name, contents] of [["run.json", JSON.stringify(record, null, 2) + "\n"], ["event-condition-evidence.jsonl", jsonl]]) {
  if (flag) await writeFile(file(name), contents, { flag: "wx" });
  else assert.equal(await readFile(file(name), "utf8"), contents);
}
const totals = Object.values(record.corpora).reduce(([exact, rows], corpus) => [exact + corpus.exact, rows + corpus.rows], [0, 0]);
console.log("Verified %d/%d exact rows, %d verbatim rows, %d historical report replays and %d later probes.",
  ...totals, evidence.length, Object.keys(prior.corpora).length, probes.rows.length);
