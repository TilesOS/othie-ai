import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { scopeAlternativeCases, scopeAlternativeDocuments } from "../../../../dist/src/evaluation/scope-alternative-cases.js";
import { scopeContrasts } from "../../../../dist/src/evaluation/scope-contrast-cases.js";
import { scopePermissionCases, scopePermissionDocuments } from "../../../../dist/src/evaluation/scope-permission-cases.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { digest, key, modes, repeats, reportDigest, sha, stable, verifyComparison } from "../prerequisite-followup/scope-evidence.mjs";

const [directory, flag, ...extra] = process.argv.slice(2);
assert(directory && (!flag || flag === "--record" || flag === "--recovered") && !extra.length,
  "Usage: node verify-evidence.mjs <seventeen-corpus directory> [--record|--recovered]");
const file = (name) => new URL(name, import.meta.url);
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const composition = await json(file("../../2026-12-01/composition-followup/run.json"));
const conditions = await json(file("../../2026-12-13/event-condition-followup/run.json"));
const prior = await json(file("../prerequisite-followup/run.json"));
const frozen = await json(file("../prerequisite-followup/checks/admission-probes.json"));
const probes = await json(file("checks/admission-probes.json"));
const scopes = ["prerequisite", "alternative", "permission"];
const extensions = {
  "scope-alternative": { documents: scopeAlternativeDocuments, cases: scopeAlternativeCases },
  "scope-permission": { documents: scopePermissionDocuments, cases: scopePermissionCases },
};
const record = { protocol: "scope-permission-v1", fixtures: ["0c80e9d", "834d2ed"], candidates: ["c82b485", "d969061"],
  probe_revision: "4c89f8f", corpora: {}, historical_reports_verified: 0 };
const evidence = [];
const recovery = flag === "--recovered" ? await json(file("checks/scope-packing.json")) : undefined;

function probe({ id, query, expected_sources }, documents) {
  return { id, expected_sources, ...Object.fromEntries(scopes.map((scope) =>
    [scope + "_sources", subjectAdmission(query, documents, scope).admitted.toSorted()])) };
}
assert.deepEqual(scopeAlternativeDocuments.slice(0, frozen.documents.length), frozen.documents);
record.preserved_admission_probes = frozen.rows.map((row, index) => {
  const scenario = scopeAlternativeCases[index];
  assert.deepEqual([scenario.id, scenario.query, scenario.sources], [row.id, row.query, row.expected_sources]);
  const outcome = probe(row, frozen.documents);
  assert.deepEqual(outcome.prerequisite_sources, prior.follow_up.find(({ id }) => id === row.id).prerequisite_sources);
  assert.deepEqual(outcome.alternative_sources, row.expected_sources);
  assert.deepEqual(outcome.permission_sources, row.expected_sources);
  return outcome;
});
assert.equal(probes.protocol, "scope-permission-admission-probes-v1");
record.follow_up = probes.rows.map((row) => probe(row, probes.documents));

for (const corpus of [...Object.keys(prior.corpora), ...Object.keys(extensions)]) {
  const read = (name) => json(join(directory, corpus, name));
  const protocol = await read("protocol.json");
  const { cases, documents, fixture_sha256 } = protocol;
  if (recovery) assert.equal(protocol.artifacts["../context/packing.js"], recovery.packer_sha256[1]);
  assert.equal(protocol.corpus, corpus);
  assert.equal(protocol.repeats, repeats.length);
  assert.equal(fixture_sha256, digest({ documents, cases }));
  assert.equal(protocol.permission_candidate.protocol, record.protocol);
  assert.equal((await read("summary.json")).completed, true);
  const archived = prior.corpora[corpus];
  const expected = { ...composition.corpora[corpus]?.prior_report_hashes };
  if (archived) {
    assert.equal(fixture_sha256, archived.fixture_sha256);
    expected["prerequisite-candidates.json"] = archived.prerequisite_sha256;
    expected["event-condition-candidates.json"] = archived.event_condition_sha256;
    if (conditions.corpora[corpus]) expected["composition-candidates.json"] = conditions.corpora[corpus].composition_sha256;
  } else {
    assert.deepEqual({ documents, cases }, extensions[corpus]);
  }

  // Freeze all reports, including the older strategies on the new fixtures.
  const files = ["results.json", "summary.json", ...Object.values(protocol).flatMap((value) => value?.output ?? [])];
  const hashes = {};
  for (const name of files) {
    const report = await read(name);
    hashes[name] = name === "results.json" ? digest(report.map(stable)) : name === "summary.json" ? digest(report) : reportDigest(report);
  }
  for (const [name, hash] of Object.entries(expected)) {
    assert.equal(hashes[name], hash, corpus + "/" + name);
    record.historical_reports_verified++;
  }

  const comparisons = {};
  const results = {};
  for (const scope of scopes) {
    const name = scope + "-candidates.json";
    const report = await read(name);
    assert.equal(hashes[name], reportDigest(report));
    comparisons[scope] = verifyComparison(protocol, scope, report);
    results[scope] = { exact: report.rows.filter((row) => row.precise_correct).length,
      ...(!archived ? { scores: report.scores } : {}) };
  }
  const { permission: candidate, alternative } = comparisons;
  for (const row of candidate.values()) {
    if (corpus !== "scope-permission") {
      const previous = alternative.get(key(row));
      assert.deepEqual(stable(row), { ...stable(previous), strategy: row.strategy });
    }
    if (row.repeat === 0 && (!archived || !row.precise_correct)) evidence.push({ corpus, ...stable(row) });
  }
  if (corpus === "scope-contrast") record.passing_pairs = modes.map((mode) => ({ mode, ids: scopeContrasts.filter(({ id }) =>
    repeats.every((repeat) => [1, 2].every((index) => candidate.get(key({ id: id + "-" + index, mode, repeat })).precise_correct)))
    .map(({ id }) => id) }));
  record.corpora[corpus] = { fixture_sha256, rows: candidate.size, results, report_hashes: hashes };
  if (!archived) record.corpora[corpus].artifacts = protocol.artifacts;
}

const jsonl = evidence.map((row) => JSON.stringify(row)).join("\n") + "\n";
record.evidence_sha256 = sha(jsonl);
if (flag === "--record") {
  await writeFile(file("run.json"), JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
  await writeFile(file("permission-evidence.jsonl"), jsonl, { flag: "wx" });
} else {
  const expected = await json(file("run.json"));
  if (recovery) {
    // Only the recorded packer build changes. Every report digest, fixture,
    // admission decision, score and exported quotation must still match.
    for (const name of Object.keys(extensions)) {
      const artifacts = expected.corpora[name].artifacts;
      assert.equal(artifacts["../context/packing.js"], recovery.packer_sha256[0]);
      artifacts["../context/packing.js"] = recovery.packer_sha256[1];
    }
  }
  assert.deepEqual(record, expected);
  assert.equal(await readFile(file("permission-evidence.jsonl"), "utf8"), jsonl);
}
const corpora = Object.values(record.corpora);
const total = (value) => corpora.reduce((sum, corpus) => sum + value(corpus), 0);
console.log("Verified %d/%d exact rows, %d verbatim rows, %d historical reports and %d later probes.",
  total((corpus) => corpus.results.permission.exact), total((corpus) => corpus.rows),
  evidence.length, record.historical_reports_verified, probes.rows.length);
