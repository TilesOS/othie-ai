import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { meaningfulTerms } from "../../../../dist/src/retrieval/terms.js";

const [dev, test, train, ...extra] = process.argv.slice(2);
assert(dev && !extra.length, "Usage: node probe-sharc-subject.mjs <dev> [<test> [<train>]]");
const prior = JSON.parse(await readFile(new URL("../../2026-12-13/event-condition-followup/checks/sharc-fallback.json", import.meta.url)));
const sha = (value) => createHash("sha256").update(value).digest("hex");

// Only trim request language in a first-person question. Preserve deictic
// references, where the reader needs the snippet to identify the subject.
const frame = /^(?:can|could|may|might|should|must|do|did|will|would|am)\s+i\s+(?:still\s+)?(?:(?:be able to|have to|need to|be)\s+)?(?:get|receive|claim|pay|apply for|qualify for|eligible for|entitled to|make (?:a )?(?:new )?claim for)\s+(.+)$/iu;
const qualifier = /\s+(?:if|when|while|before|after|unless|because|in|as|with|without|from|on|for|to)\s+/iu;
const singular = (term) => term.replace(/([^aeiou])ies$/u, "$1y")
  .replace(/(ss|sh|ch|x|z)es$/u, "$1").replace(/(?<![suia])s$/u, "");

function questionSubject(question) {
  const tail = frame.exec(question.trim().replace(/\s+/gu, " "))?.[1];
  if (!tail || /^(?:this|that|these|those|it|them)\b/iu.test(tail)) return [];
  return meaningfulTerms(tail.split(qualifier, 1)[0]).filter((word) => word !== "any" && word !== "some");
}

function decide(question, snippet) {
  const words = new Set(meaningfulTerms(snippet));
  const overlap = meaningfulTerms(question).some((word) => words.has(word));
  const subject = questionSubject(question);
  const normalized = new Set([...words].map(singular));
  const present = subject.some((word) => normalized.has(singular(word)));
  // No corpus frequencies, neighboring test examples, or labels enter these decisions.
  return { subject_terms: subject.length, admitted: {
    lexical: overlap,
    multiword: overlap && (subject.length < 2 || present),
    explicit: overlap && (!subject.length || present),
    inflected: subject.length ? present : overlap,
  } };
}

assert.deepEqual(questionSubject("Do I qualify for this loan?"), []);
assert.deepEqual(questionSubject("Can I apply for a permit if I travel?"), ["permit"]);
assert.deepEqual(questionSubject("Can I get bus passes?"), ["bus", "passes"]);
assert.equal(decide("Can I get bus passes?", "Get help with prescriptions.").admitted.multiword, false);
assert.equal(decide("Can I get bus passes?", "Get your travel pass here.").admitted.multiword, true);
assert.equal(decide("Can I get bus passes?", "A pass is required.").admitted.inflected, true);
assert.equal(decide("How do I get there?", "Get directions here.").admitted.explicit, true);

const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const seenQuestions = new Set(), seenSnippets = new Set();
async function evaluate(path, split) {
  const bytes = await readFile(path);
  const frozen = prior.scores[split];
  const transfer = split === "train";
  assert.equal(sha(bytes), transfer ? "d37d349758a69644fbf49827b1a0893f6099752b0ccc9c7e29bd315e5228429c"
    : frozen.split_sha256, split + " split changed");
  const pairs = new Map();
  const excluded = new Set();
  const structured = [];
  let disagreements = 0;
  for (const { utterance_id, question, snippet, scenario, history, answer } of JSON.parse(bytes)) {
    if (!transfer) {
      seenQuestions.add(normalize(question));
      seenSnippets.add(normalize(snippet));
    }
    if (scenario.trim() || history.length) continue;
    const key = sha(JSON.stringify([question, snippet]));
    if (transfer && (seenQuestions.has(normalize(question)) || seenSnippets.has(normalize(snippet)))) {
      excluded.add(key);
      continue;
    }
    const relevant = answer.trim().toLowerCase() !== "irrelevant";
    if (pairs.has(key)) {
      assert.equal(pairs.get(key).relevant, relevant);
      continue;
    }
    const { subject_terms, admitted } = decide(question, snippet);
    const documents = [{ name: "sharc.md", text: snippet }];
    const comparison = subjectAdmission(question, documents, "prerequisite");
    const selected = comparison.admitted.length > 0;
    const actions = comparison.clauses.flatMap((clause) => clause.action_bindings ?? []);
    if (selected !== admitted.lexical) disagreements++;
    if (actions.length) {
      structured.push({ utterance_id, question_sha256: sha(question), relevant,
        label: /^(?:yes|no|irrelevant)$/iu.test(answer.trim()) ? answer.trim().toLowerCase() : "follow-up",
        lexical: admitted.lexical, event_condition: subjectAdmission(question, documents, "event-condition").admitted.length > 0,
        prerequisite: selected, actions: actions.length, matched_assertions: actions.reduce((n, action) => n + action.assertions.length, 0),
        requested_triggers: actions.reduce((n, action) => n + (action.requested_triggers?.length ?? 0), 0) });
    }
    if (transfer) {
      admitted.prerequisite = selected;
      admitted.prerequisite_with_multiword = actions.length ? selected : selected && admitted.multiword;
    }
    pairs.set(key, { utterance_id, question, relevant, subject_terms, admitted });
  }
  const rows = [...pairs.values()];
  if (!transfer) {
    assert.equal(rows.length, frozen.unique_context_free_pairs);
    assert.equal(disagreements, 0);
    assert.equal(structured.length, 0);
  }
  const mixed = [...Map.groupBy(rows, (row) => row.question).values()].filter((group) =>
    group.some((row) => row.relevant) && group.some((row) => !row.relevant));
  const positives = rows.filter((row) => row.relevant);
  const negatives = rows.filter((row) => !row.relevant);
  assert(positives.length && negatives.length);
  const overlapping = negatives.filter((row) => row.admitted.lexical);
  const score = (subset, correct) => ({ correct: subset.filter(correct).length, total: subset.length });
  const strategies = Object.fromEntries(Object.keys(rows[0].admitted).map((name) => {
    const correct = (row) => row.admitted[name] === row.relevant;
    const changed = (subset, improved) => subset.filter((row) =>
      row.admitted[name] !== row.admitted.lexical && correct(row) === improved).map((row) => row.utterance_id);
    const lost = changed(positives, false);
    const added = changed(negatives, false);
    return [name, {
      recall: score(positives, correct), no_op: score(negatives, correct),
      overlapping_no_op: score(overlapping, correct),
      exact_mixed_questions: score(mixed, (group) => group.every(correct)),
      lost_relevant: lost.length, recovered_relevant: changed(positives, true).length, newly_admitted_irrelevant: added.length,
      ...(name === "lexical" ? {} : { lost_ids: lost, added_irrelevant_ids: added }),
    }];
  }));
  if (!transfer) assert.deepEqual(strategies.lexical, frozen.strategies["lexical-overlap"]);
  return { split_sha256: sha(bytes), pairs: pairs.size, structured_action_pairs: structured.length,
    ...(transfer ? { excluded_pairs: excluded.size, prerequisite_disagreements_with_lexical: disagreements,
      structured_questions: new Set(structured.map((row) => row.question_sha256)).size, structured } : {}),
    explicit_subject_pairs: rows.filter((row) => row.subject_terms > 0).length,
    multiword_subject_pairs: rows.filter((row) => row.subject_terms > 1).length,
    decisions_sha256: sha(JSON.stringify(rows.map(({ question, ...row }) => row))), strategies };
}

const scores = { dev: await evaluate(dev, "dev") };
if (test) scores.test = await evaluate(test, "test");
if (train) {
  const recorded = JSON.parse(await readFile(new URL("checks/sharc-subject.json", import.meta.url)));
  assert.deepEqual(scores, recorded.scores);
  console.log(JSON.stringify({ protocol: "sharc-question-subject-transfer-v1",
    selection: "Context-free train pairs with neither question nor snippet in any dev or test row after NFKC, lowercasing and collapsing non-alphanumeric runs.",
    diagnostic: "After observing structured matches, also score prerequisite alone and with the multiword filter applied only to unstructured admissions.",
    scores: await evaluate(train, "train") }, null, 2));
} else {
  console.log(JSON.stringify({ protocol: "sharc-question-subject-v1",
    input: "Frozen December 13 split hashes, context-free pairs, labels and lexical scores. Only Irrelevant counts as a no-op.",
    comparison: "Single pairs only. Multiword and explicit require lexical overlap plus a normalized subject match for two or more terms or one or more terms respectively. Inflected allows that match without exact overlap. All keep lexical fallback outside the selected question frames.",
    selection: "Dev examples inspected before freezing the rules. Historical test summaries were known. This is a repeated benchmark.",
    scores }, null, 2));
}
