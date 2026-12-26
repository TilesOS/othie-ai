import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { escapeXml } from "../../../../dist/src/context/xml.js";
import { queryScopeScores } from "../../../../dist/src/evaluation/query-scope-metrics.js";
import { scoreQueryScope } from "../../../../dist/src/evaluation/query-scope.js";
import { scopeContrasts } from "../../../../dist/src/evaluation/scope-contrast-cases.js";
import { scopePrerequisiteCases, scopePrerequisiteDocuments } from "../../../../dist/src/evaluation/scope-prerequisite-cases.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { countTokens } from "../../../../dist/src/tokenizer.js";

const [directory, flag, ...extra] = process.argv.slice(2);
assert(directory && (!flag || flag === "--record") && !extra.length,
  "Usage: node verify-evidence.mjs <fifteen-corpus directory> [--record]");
const file = (name) => new URL(name, import.meta.url);
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const digest = (value) => sha(JSON.stringify(value));
const stable = ({ component_wall_ms, ...row }) => row;
const reportDigest = (report) => digest({ ...report, rows: report.rows.map(stable) });
const key = ({ id, repeat, mode }) => [mode, repeat, id].join("/");
const modes = ["excerpts", "rules_only"];
const repeats = [0, 1];
const composition = await json(file("../../2026-12-01/composition-followup/run.json"));
const prior = await json(file("../../2026-12-13/event-condition-followup/run.json"));
const frozen = await json(file("../../2026-12-13/event-condition-followup/checks/admission-probes.json"));
const probes = await json(file("checks/admission-probes.json"));
const record = { protocol: "scope-prerequisite-v1", fixture_revision: "4812464", source_revision: "63b0848", corpora: {} };
const evidence = [];
let historical = 0;

function probeAdmission({ id, query, expected_sources }, documents) {
  return { id, expected_sources,
    event_condition_sources: subjectAdmission(query, documents, "event-condition").admitted.toSorted(),
    prerequisite_sources: subjectAdmission(query, documents, "prerequisite").admitted.toSorted() };
}

assert.deepEqual(scopePrerequisiteDocuments.slice(0, frozen.documents.length), frozen.documents);
record.preserved_admission_probes = frozen.rows.map((probe, index) => {
  const scenario = scopePrerequisiteCases[index];
  assert.deepEqual([scenario.id, scenario.query, scenario.sources], [probe.id, probe.query, probe.expected_sources]);
  const outcome = probeAdmission(probe, frozen.documents);
  const previous = prior.follow_up.find(({ id }) => id === probe.id);
  assert.deepEqual(outcome.event_condition_sources, previous.event_condition_sources, probe.id);
  assert.deepEqual(outcome.prerequisite_sources, probe.expected_sources, probe.id);
  return outcome;
});
assert.equal(probes.protocol, "scope-prerequisite-admission-probes-v1");
record.follow_up = probes.rows.map((probe) => probeAdmission(probe, probes.documents));

function verifyRow(row, scenario, documents, sources, scope) {
  const { assertions, admitted, terms, clauses } = row;
  assert.equal(row.strategy, "request-" + scope);
  assert.deepEqual(row.expected_sources, scenario.sources);
  assert.deepEqual({ clauses, terms, assertions, admitted }, subjectAdmission(scenario.query, documents, scope));
  assert.equal(row.query, terms.join(" ") || "?");
  assert.deepEqual(row.actual_sources, row.prepack_sources);
  assert(row.actual_sources.every((source) => admitted.includes(source)));
  assert.equal(row.text.match(/<citation /gu)?.length ?? 0, row.evidence.length);
  for (const { source, quote } of row.evidence) {
    assert.equal(source, "s1/" + basename(source));
    assert(quote.trim() && sources.get(basename(source)).includes(quote));
    const item = row.mode === "excerpts" ? `<excerpt>${escapeXml(quote)}` : `<text verbatim="true">${escapeXml(quote)}</text>`;
    assert(row.text.includes(`${item}<citation source="${escapeXml(source)}" at="lines 1-1"/>`));
  }
  for (const clause of clauses) for (const binding of clause.action_bindings ?? []) {
    for (const { source, text, antecedents } of [...binding.assertions, ...(binding.trigger_candidates ?? [])]) {
      const original = sources.get(source);
      assert(text.trim() && original.includes(text));
      for (const antecedent of antecedents ?? []) {
        assert(antecedent.text.trim() && original.includes(antecedent.text));
        assert(original.indexOf(antecedent.text) < original.lastIndexOf(text));
      }
    }
  }
  const tokens = countTokens(row.text, "o200k_base");
  assert(tokens <= 500 && row.citations_exact && row.cap_passed);
  assert.equal(Number(/ tokens="(\d+)"/u.exec(row.text)?.[1]), tokens);
  for (const [field, value] of Object.entries(scoreQueryScope(scenario, row.evidence, documents))) {
    assert.deepEqual(row[field], value);
  }
}

for (const corpus of [...Object.keys(prior.corpora), "scope-prerequisite"]) {
  const read = (name) => json(join(directory, corpus, name));
  const [protocol, baseline, candidate] = await Promise.all([
    read("protocol.json"), read("event-condition-candidates.json"), read("prerequisite-candidates.json"),
  ]);
  assert.equal(protocol.corpus, corpus);
  assert.equal(protocol.repeats, repeats.length);
  assert.equal(protocol.fixture_sha256, digest({ documents: protocol.documents, cases: protocol.cases }));
  assert.equal(protocol.prerequisite_candidate.protocol, record.protocol);
  assert.equal((await read("summary.json")).completed, true);
  const archived = prior.corpora[corpus];
  if (archived) {
    assert.equal(protocol.fixture_sha256, archived.fixture_sha256);
    assert.equal(reportDigest(baseline), archived.event_condition_sha256, corpus);
    historical++;
    // The December 13 record stores the two most recent arms. December 1
    // also freezes the earlier strategies, results and baseline summaries.
    const hashes = { ...composition.corpora[corpus]?.prior_report_hashes,
      "composition-candidates.json": archived.composition_sha256 };
    for (const [name, expected] of Object.entries(hashes)) {
      const report = await read(name);
      const actual = name === "results.json" ? digest(report.map(stable)) : name === "summary.json" ? digest(report) : reportDigest(report);
      assert.equal(actual, expected, corpus + "/" + name);
      historical++;
    }
  } else {
    assert.deepEqual(protocol.documents, scopePrerequisiteDocuments);
    assert.deepEqual(protocol.cases, scopePrerequisiteCases);
    record.artifacts = protocol.artifacts;
  }

  const sources = new Map(protocol.documents.map(({ name, text }) => [name, text]));
  const maps = [];
  for (const [scope, report] of [["event-condition", baseline], ["prerequisite", candidate]]) {
    assert.equal(report.protocol, "scope-" + scope + "-v1");
    const byKey = new Map(report.rows.map((row) => [key(row), row]));
    assert.equal(byKey.size, report.rows.length);
    assert.equal(byKey.size, protocol.cases.length * modes.length * repeats.length);
    for (const scenario of protocol.cases) for (const mode of modes) for (const repeat of repeats) {
      const row = byKey.get(key({ mode, repeat, id: scenario.id }));
      assert(row, scenario.id);
      verifyRow(row, scenario, protocol.documents, sources, scope);
      assert.deepEqual(stable(row), { ...stable(byKey.get(key({ ...row, repeat: 0 }))), repeat });
    }
    assert.deepEqual(report.scores, modes.map((mode) => ({ mode, strategy: "request-" + scope,
      ...queryScopeScores(report.rows.filter((row) => row.mode === mode)) })));
    maps.push(byKey);
  }
  const [priorByKey, candidateByKey] = maps;
  const exact = candidate.rows.filter(({ precise_correct }) => precise_correct).length;
  record.corpora[corpus] = { fixture_sha256: protocol.fixture_sha256,
    event_condition_sha256: reportDigest(baseline), prerequisite_sha256: reportDigest(candidate),
    exact, rows: candidate.rows.length, scores: [...baseline.scores, ...candidate.scores] };
  if (corpus === "scope-contrast") record.passing_pairs = modes.map((mode) => ({ mode, ids: scopeContrasts.filter(({ id }) =>
    repeats.every((repeat) => [1, 2].every((index) => candidateByKey.get(key({ id: id + "-" + index, mode, repeat })).precise_correct)))
    .map(({ id }) => id) }));
  evidence.push(...candidate.rows.filter((row) => row.repeat === 0 && (!archived || !row.precise_correct
    || !priorByKey.get(key(row)).precise_correct)).map((row) => ({ corpus, ...stable(row) })));
}

const jsonl = evidence.map((row) => JSON.stringify(row)).join("\n") + "\n";
record.evidence_sha256 = sha(jsonl);
record.historical_reports_verified = historical;
for (const [name, contents] of [["run.json", JSON.stringify(record, null, 2) + "\n"], ["prerequisite-evidence.jsonl", jsonl]]) {
  if (flag) await writeFile(file(name), contents, { flag: "wx" });
  else assert.equal(await readFile(file(name), "utf8"), contents);
}
const totals = Object.values(record.corpora).reduce(([exact, rows], corpus) => [exact + corpus.exact, rows + corpus.rows], [0, 0]);
console.log("Verified %d/%d exact rows, %d verbatim rows, %d historical reports and %d later probes.",
  ...totals, evidence.length, historical, probes.rows.length);
