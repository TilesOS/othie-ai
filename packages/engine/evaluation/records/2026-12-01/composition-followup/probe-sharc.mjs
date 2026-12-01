import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { meaningfulTerms } from "../../../../dist/src/retrieval/terms.js";

const [path, ...extra] = process.argv.slice(2);
assert(path && !extra.length, "Usage: node probe-sharc.mjs <labeled ShARC JSON file>");
const sha = (value) => createHash("sha256").update(value).digest("hex");
const bytes = await readFile(path);
const examples = JSON.parse(bytes);
assert(Array.isArray(examples) && examples.length);
const pairs = new Map();
for (const { utterance_id, question, snippet, scenario, history, answer } of examples) {
  assert(typeof utterance_id === "string" && typeof question === "string" && typeof snippet === "string"
    && typeof scenario === "string" && Array.isArray(history) && typeof answer === "string" && answer.trim());
  if (scenario.trim() || history.length) continue;
  const key = sha(JSON.stringify([question, snippet]));
  const relevant = answer.trim().toLowerCase() !== "irrelevant";
  const previous = pairs.get(key);
  if (previous) assert.equal(previous.relevant, relevant, "A duplicate pair has inconsistent labels");
  else pairs.set(key, { utterance_id, question, snippet, relevant });
}

const rows = [];
const scopes = ["event", "coordination", "composition"];
for (const { utterance_id, question, snippet, relevant } of pairs.values()) {
  const words = new Set(meaningfulTerms(snippet));
  const overlap = meaningfulTerms(question).some((term) => words.has(term));
  const document = [{ name: "sharc.md", text: snippet }];
  const admitted = { "lexical-overlap": overlap };
  const structured = {};
  for (const scope of scopes) {
    const result = subjectAdmission(question, document, scope);
    admitted[scope] = result.admitted.length === 1;
    structured[scope] = result.clauses.some((clause) => clause.action_bindings?.length > 0);
  }
  rows.push({ utterance_id, relevant, overlap, admitted, structured });
}
const score = (subset) => Object.fromEntries(["lexical-overlap", ...scopes].map((strategy) => [strategy, {
  recall: {
    correct: subset.filter((row) => row.relevant && row.admitted[strategy]).length,
    total: subset.filter((row) => row.relevant).length,
  },
  no_op: {
    correct: subset.filter((row) => !row.relevant && !row.admitted[strategy]).length,
    total: subset.filter((row) => !row.relevant).length,
  },
}]));
const all = score(rows);
assert(all.composition.recall.total && all.composition.no_op.total);
console.log(JSON.stringify({
  protocol: "sharc-single-snippet-admission-v1",
  dataset: "ShARC (Saeidi et al., EMNLP 2018)",
  split_file: basename(path), split_sha256: sha(bytes), total_instances: examples.length,
  unique_context_free_pairs: rows.length, result_sha256: sha(JSON.stringify(rows)),
  labels: "Treat only Irrelevant as a no-op. Yes, No and follow-up questions indicate a relevant snippet.",
  input: "Question and associated snippet only. Include all rows with empty scenario and history and collapse byte-identical question/snippet pairs.",
  all, with_lexical_overlap: score(rows.filter(({ overlap }) => overlap)),
  structured_action_pairs: Object.fromEntries(scopes.map((scope) =>
    [scope, rows.filter(({ structured }) => structured[scope]).length])),
  disagreements_with_lexical_overlap: Object.fromEntries(scopes.map((scope) =>
    [scope, rows.filter(({ admitted, overlap }) => admitted[scope] !== overlap).length])),
  changes_from_coordination: rows.filter(({ admitted }) => admitted.coordination !== admitted.composition),
}, null, 2));
