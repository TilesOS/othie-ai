import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { meaningfulTerms } from "../../../../dist/src/retrieval/terms.js";

const [devPath, testPath, ...extra] = process.argv.slice(2);
assert(devPath && testPath && !extra.length, "Usage: node probe-sharc-fallback.mjs <ShARC dev JSON> <ShARC test JSON>");
const sha = (value) => createHash("sha256").update(value).digest("hex");
const [dev, test] = await Promise.all([readSplit(devPath), readSplit(testPath)]);

async function readSplit(path) {
  const bytes = await readFile(path);
  const rows = JSON.parse(bytes);
  assert(Array.isArray(rows) && rows.length);
  const pairs = new Map();
  const snippets = new Set();
  for (const { utterance_id, question, snippet, scenario, history, answer } of rows) {
    assert(typeof utterance_id === "string" && typeof question === "string" && typeof snippet === "string"
      && typeof scenario === "string" && Array.isArray(history) && typeof answer === "string" && answer.trim());
    snippets.add(snippet);
    if (scenario.trim() || history.length) continue;
    const pair = sha(JSON.stringify([question, snippet]));
    const relevant = answer.trim().toLowerCase() !== "irrelevant";
    const previous = pairs.get(pair);
    if (previous) assert.equal(previous.relevant, relevant, "A duplicate pair has inconsistent labels");
    else pairs.set(pair, { utterance_id, question, snippet, relevant });
  }
  return { bytes_sha256: sha(bytes), rows: rows.length, pairs, snippets };
}

function inflectedTerms(text) {
  return new Set(meaningfulTerms(text).map((term) => term.replace(/([^aeiou])ies$/u, "$1y")
    .replace(/(ss|sh|ch|x|z)es$/u, "$1").replace(/(?<![suia])s$/u, "")));
}

const frequency = new Map();
// Use the distribution of distinct dev snippets, excluding exact test snippets.
const frequencySnippets = [...dev.snippets].filter((snippet) => !test.snippets.has(snippet));
assert(frequencySnippets.length);
for (const snippet of frequencySnippets) for (const term of inflectedTerms(snippet)) {
  frequency.set(term, (frequency.get(term) ?? 0) + 1);
}
const rareCutoff = frequencySnippets.length * 0.05;

const strategies = ["lexical-overlap", "two-exact-terms", "inflected-overlap", "selective-inflected-overlap"];

function evaluate(split) {
  const rows = [...split.pairs.values()].map(({ utterance_id, question, snippet, relevant }) => {
    const words = new Set(meaningfulTerms(snippet));
    const exact = meaningfulTerms(question).filter((term) => words.has(term));
    const inflected = inflectedTerms(snippet);
    const shared = [...inflectedTerms(question)].filter((term) => inflected.has(term));
    const admission = subjectAdmission(question, [{ name: "sharc.md", text: snippet }], "event-condition");
    return { utterance_id, question, relevant, structured: admission.clauses.some((clause) => clause.action_bindings?.length > 0),
      candidate_admits: admission.admitted.length === 1, admitted: {
        "lexical-overlap": exact.length > 0,
        "two-exact-terms": exact.length >= 2,
        "inflected-overlap": shared.length > 0,
        "selective-inflected-overlap": shared.length >= 2 || shared.some((term) => (frequency.get(term) ?? 0) <= rareCutoff),
      } };
  });
  const questions = Map.groupBy(rows, ({ question }) => question);
  const mixed = [...questions.values()].filter((group) => group.some((row) => row.relevant) && group.some((row) => !row.relevant));
  const positive = rows.filter(({ relevant }) => relevant);
  const negative = rows.filter(({ relevant }) => !relevant);
  assert(positive.length && negative.length);
  const baseline = "lexical-overlap";
  const counts = (subset, strategy, decision) => subset.filter(({ admitted }) => admitted[strategy] === decision).length;
  return { split_sha256: split.bytes_sha256, instances: split.rows, unique_context_free_pairs: rows.length,
    decisions_sha256: sha(JSON.stringify(rows.map(({ question: _, ...row }) => row))),
    structured_action_pairs: rows.filter(({ structured }) => structured).length,
    candidate_disagreements_with_lexical_overlap: rows.filter(({ candidate_admits, admitted }) => candidate_admits !== admitted[baseline]).length,
    strategies: Object.fromEntries(strategies.map((strategy) => [strategy, {
      recall: { correct: counts(positive, strategy, true), total: positive.length },
      no_op: { correct: counts(negative, strategy, false), total: negative.length },
      overlapping_no_op: { correct: counts(negative.filter(({ admitted }) => admitted[baseline]), strategy, false),
        total: counts(negative, baseline, true) },
      exact_mixed_questions: { correct: mixed.filter((group) => group.every(({ relevant, admitted }) => admitted[strategy] === relevant)).length,
        total: mixed.length },
      lost_relevant: counts(positive.filter(({ admitted }) => admitted[baseline]), strategy, false),
      recovered_relevant: counts(positive.filter(({ admitted }) => !admitted[baseline]), strategy, true),
      newly_admitted_irrelevant: counts(negative.filter(({ admitted }) => !admitted[baseline]), strategy, true),
    }])) };
}

const scores = { dev: evaluate(dev), test: evaluate(test) };
console.log(JSON.stringify({ protocol: "sharc-fallback-comparison-v1",
  input: "Distinct question/snippet pairs with empty scenario and history. Score only Irrelevant as a no-op.",
  selection: "Fixed comparisons. Selective arm accepts two inflected matches or one term appearing in at most 5% of dev-only snippets. Unseen terms have frequency zero. No label enters the frequency calculation.",
  frequency_snippets: frequencySnippets.length,
  duplicate_pairs_across_splits: [...test.pairs.keys()].filter((pair) => dev.pairs.has(pair)).length,
  scores,
}, null, 2));
