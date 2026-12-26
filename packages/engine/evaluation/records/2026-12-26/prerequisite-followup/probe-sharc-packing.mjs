import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { configSchema } from "../../../../dist/src/config.js";
import { packContext } from "../../../../dist/src/context/packing.js";
import { escapeXml } from "../../../../dist/src/context/xml.js";
import { OthieEngine } from "../../../../dist/src/engine/service.js";
import { scoreQueryScope } from "../../../../dist/src/evaluation/query-scope.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { hybridRetrieve } from "../../../../dist/src/retrieval/hybrid.js";
import { EXTRACTION_PROMPT_VERSION } from "../../../../dist/src/rules/extractor.js";
import { selectRules } from "../../../../dist/src/rules/selection.js";
import { countTokens } from "../../../../dist/src/tokenizer.js";
import { decide, sharcFixtures } from "./sharc-fixtures.mjs";

const [dev, test, train, ...extra] = process.argv.slice(2);
assert(dev && test && train && !extra.length, "Usage: node probe-sharc-packing.mjs <dev> <test> <train>");
const inputs = await sharcFixtures(dev, test, train);
const sha = (value) => createHash("sha256").update(value).digest("hex");
const tokens = (text) => countTokens(text, "o200k_base");

function groups(rows) {
  return [...Map.groupBy(rows, (row) => row.question)].map(([query, pairs], index) => {
    // Stable IDs depend only on group order and snippet bytes, never on the label.
    const ordered = pairs.toSorted((a, b) => sha(a.snippet).localeCompare(sha(b.snippet)));
    const documents = ordered.map(({ snippet }, i) => ({ name: "d" + i + ".md", text: snippet }));
    const sources = documents.filter((_, i) => ordered[i].relevant).map(({ name }) => name);
    return { query, documents, sources, profileName: "q" + index };
  });
}

async function seed(engine, scenarios, rulesOnly) {
  const chunks = [];
  const model = engine.config.models.compiler;
  for (const { profileName: profile, documents } of scenarios) {
    const root = engine.config.profiles[profile].sources[0].root;
    await mkdir(root);
    for (const { name, text } of documents) {
      const documentId = profile + "/" + name, revisionId = documentId + "-v1";
      const sourcePath = join(root, name), contentHash = sha(text);
      const role = rulesOnly ? "authoritative" : "reference";
      const location = "lines 1-" + text.split("\n").length;
      const fields = { documentId, revisionId, profile, text, location, sourcePath, authorityPriority: 80 };
      engine.store.beginReplacement({ documentId, revisionId, path: sourcePath, profile, role, authority: 80, weight: 1,
        contentHash, parserVersion: "sharc", chunkerVersion: "sharc", mtimeMs: 1, size: Buffer.byteLength(text) });
      const chunk = { ...fields, id: documentId + "-chunk", sourceRole: role, retrievalWeight: 1,
        heading: "", contentHash, tokenCount: tokens(text) };
      engine.store.publishReplacement(documentId, revisionId, contentHash, [chunk]);
      chunks.push(chunk);
      if (rulesOnly) engine.store.replaceRules(documentId, revisionId, [{ ...fields, id: documentId + "-rule",
        quotation: text, global: false, category: "fixture", applicability: "fixture",
        modelIdentity: [model.provider, model.model, model.revision].join(":"), promptVersion: EXTRACTION_PROMPT_VERSION }]);
    }
  }
  await engine.lance.addText(chunks);
}

function score(scenario, candidates, result, rulesOnly) {
  const { documents, sources } = scenario;
  const { brief, text, status } = result;
  assert.equal(status.tokenCount, tokens(text));
  assert(status.tokenCount <= 500);
  const evidence = rulesOnly ? brief.applicable_rules.map(({ citation }) => citation)
    : brief.permitted_excerpts.map((item) => ({ ...item.citation, quote: item.text }));
  assert.equal(text.match(/<citation /gu)?.length ?? 0, evidence.length);
  const prepack = candidates.map((item) => basename(item.sourcePath)).sort();
  const score = scoreQueryScope(scenario, evidence, documents);
  const inexact = evidence.filter(({ source, at, quote }) => {
    const name = basename(source);
    const original = documents.find((doc) => doc.name === name)?.text;
    assert(original && source === "s1/" + name && prepack.includes(name));
    assert.equal(at, "lines 1-" + original.split("\n").length);
    const item = rulesOnly ? '<text verbatim="true">' + escapeXml(quote) + "</text>" : "<excerpt>" + escapeXml(quote);
    assert(text.includes(item + `<citation source="${source}" at="${at}"/>`));
    return !quote.trim() || !original.includes(quote);
  });
  return { prepack, actual: score.actual_sources, additional: score.additional_sources,
    missing: [...new Set([...score.missing_sources, ...score.missing_sentences.map((item) => item.source)])],
    incomplete: score.missing_sentences.length, prepack_missing: sources.filter((name) => !prepack.includes(name)),
    inexact: inexact.length, exact: score.precise_correct && !inexact.length, tokens: status.tokenCount, xml_sha256: sha(text),
    normalized_evidence: sha(JSON.stringify(evidence.map(({ source, at, quote }) => [source, at, quote.replace(/\s+/gu, " ")]))) };
}

async function evaluate(engine, scenario, rulesOnly) {
  const { query, profileName, documents, sources } = scenario;
  const { config, store, lance, providers } = engine;
  const profile = config.profiles[profileName];
  const request = { query, max_tokens: 500, surface: "code", phase: "turn_start" };
  const original = await engine.context(profileName, request);
  const { hits, keywordAvailable, vectorAvailable } = await hybridRetrieve({ query, profileName, profile, config, store, lance, providers });
  assert(keywordAvailable && !vectorAvailable);
  const ranked = rulesOnly ? selectRules(store.listRules(profileName), query, []) : hits.map((hit) => hit.chunk);
  assert(ranked.every((item) => item.profile === profileName));
  const multiword = new Set(documents.filter(({ text }) => decide(query, text).admitted.multiword).map((doc) => doc.name));
  const admission = subjectAdmission(query, documents, "prerequisite");
  const structured = admission.clauses.some((clause) => clause.action_bindings?.length);
  const permitted = new Set(admission.admitted);
  const strategies = {
    engine: () => true,
    multiword: (name) => multiword.has(name),
    prerequisite: (name) => permitted.has(name),
    combined: (name) => permitted.has(name) && (structured || multiword.has(name)),
  };
  const results = {};
  for (const [key, allow] of Object.entries(strategies)) {
    const candidates = ranked.filter((item) => allow(basename(item.sourcePath)));
    const result = packContext(profileName, profile, request, { rules: rulesOnly ? candidates : [],
      excerpts: rulesOnly ? [] : candidates, keywordAvailable, vectorAvailable }, true, store.getRevisionCounters());
    if (key === "engine") assert.deepEqual(result, original);
    results[key] = score(scenario, candidates, result, rulesOnly);
  }
  return { question_sha256: sha(query), sources, mixed: sources.length > 0 && sources.length < documents.length, results };
}

async function replay(scenarios, rulesOnly, reverse) {
  const root = await realpath(await mkdtemp(join(tmpdir(), "othie-sharc-")));
  let engine;
  try {
    const profiles = Object.fromEntries(scenarios.map(({ profileName }) => [profileName, {
      sources: [{ root: join(root, profileName), role: rulesOnly ? "authoritative" : "reference", authority_priority: 80 }],
      permitted_exports: rulesOnly ? "rules_only" : "rules_and_excerpts",
      providers: { extraction: [], embeddings: [], synthesis: [] },
    }]));
    const config = configSchema.parse({ version: 1, data_dir: root, ingestion: { watch_enabled: false }, profiles });
    engine = new OthieEngine(config, root);
    await seed(engine, scenarios, rulesOnly);
    const rows = [];
    for (const scenario of reverse ? scenarios.toReversed() : scenarios) rows.push(await evaluate(engine, scenario, rulesOnly));
    return reverse ? rows.reverse() : rows;
  } finally {
    try { await engine?.stop(); } finally { await rm(root, { recursive: true, force: true }); }
  }
}

function summarize(rows) {
  const positive = rows.filter((row) => row.sources.length);
  const negative = rows.filter((row) => !row.sources.length);
  const mixed = rows.filter((row) => row.mixed);
  const count = (subset, test) => subset.filter(test).length;
  const strategies = {};
  for (const key of Object.keys(rows[0].results)) {
    const result = (row) => row.results[key];
    const lost = positive.filter((row) => !row.results.engine.missing.length && result(row).missing.length);
    strategies[key] = {
      complete_before_packing: count(positive, (row) => !result(row).prepack_missing.length),
      complete_after_packing: count(positive, (row) => !result(row).missing.length),
      exact_positive: count(positive, (row) => result(row).exact),
      exact_mixed: count(mixed, (row) => result(row).exact),
      no_op: count(negative, (row) => result(row).exact),
      inexact_quotes: rows.reduce((sum, row) => sum + result(row).inexact, 0),
      inexact_questions: rows.filter((row) => result(row).inexact).map((row) => row.question_sha256),
      normalized_evidence_sha256: sha(JSON.stringify(rows.map((row) => [row.question_sha256, result(row).normalized_evidence]))),
      max_tokens: Math.max(...rows.map((row) => result(row).tokens)),
      lost_complete_positives: lost.map((row) => row.question_sha256),
    };
  }
  return { positive: positive.length, mixed: mixed.length, negative: negative.length, strategies };
}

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
