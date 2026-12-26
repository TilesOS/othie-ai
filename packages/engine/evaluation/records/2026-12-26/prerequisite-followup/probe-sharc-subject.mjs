import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { decide, questionSubject, sharcFixtures } from "./sharc-fixtures.mjs";

const [dev, test, train, ...extra] = process.argv.slice(2);
assert(dev && !extra.length, "Usage: node probe-sharc-subject.mjs <dev> [<test> [<train>]]");
const prior = JSON.parse(await readFile(new URL("../../2026-12-13/event-condition-followup/checks/sharc-fallback.json", import.meta.url)));
const sha = (value) => createHash("sha256").update(value).digest("hex");

assert.deepEqual(questionSubject("Do I qualify for this loan?"), []);
assert.deepEqual(questionSubject("Can I apply for a permit if I travel?"), ["permit"]);
assert.deepEqual(questionSubject("Can I get bus passes?"), ["bus", "passes"]);
assert.equal(decide("Can I get bus passes?", "Get help with prescriptions.").admitted.multiword, false);
assert.equal(decide("Can I get bus passes?", "Get your travel pass here.").admitted.multiword, true);
assert.equal(decide("Can I get bus passes?", "A pass is required.").admitted.inflected, true);
assert.equal(decide("How do I get there?", "Get directions here.").admitted.explicit, true);

const inputs = await sharcFixtures(dev, test, train);

function evaluate(split) {
  const { split_sha256, rows: pairs, excluded } = inputs[split];
  const frozen = prior.scores[split];
  const transfer = split === "train";
  const structured = [];
  let disagreements = 0;
  const rows = pairs.map(({ utterance_id, question, snippet, relevant, answer }) => {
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
    return { utterance_id, question, relevant, subject_terms, admitted };
  });
  if (!transfer) {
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
  return { split_sha256, pairs: pairs.length, structured_action_pairs: structured.length,
    ...(transfer ? { excluded_pairs: excluded, prerequisite_disagreements_with_lexical: disagreements,
      structured_questions: new Set(structured.map((row) => row.question_sha256)).size, structured } : {}),
    explicit_subject_pairs: rows.filter((row) => row.subject_terms > 0).length,
    multiword_subject_pairs: rows.filter((row) => row.subject_terms > 1).length,
    decisions_sha256: sha(JSON.stringify(rows.map(({ question, ...row }) => row))), strategies };
}

const scores = { dev: evaluate("dev") };
if (test) scores.test = evaluate("test");
if (train) {
  const recorded = JSON.parse(await readFile(new URL("checks/sharc-subject.json", import.meta.url)));
  assert.deepEqual(scores, recorded.scores);
  console.log(JSON.stringify({ protocol: "sharc-question-subject-transfer-v1",
    selection: "Context-free train pairs with neither question nor snippet in any dev or test row after NFKC, lowercasing and collapsing non-alphanumeric runs.",
    diagnostic: "After observing structured matches, also score prerequisite alone and with the multiword filter applied only to unstructured admissions.",
    scores: evaluate("train") }, null, 2));
} else {
  console.log(JSON.stringify({ protocol: "sharc-question-subject-v1",
    input: "Frozen December 13 split hashes, context-free pairs, labels and lexical scores. Only Irrelevant counts as a no-op.",
    comparison: "Single pairs only. Multiword and explicit require lexical overlap plus a normalized subject match for two or more terms or one or more terms respectively. Inflected allows that match without exact overlap. All keep lexical fallback outside the selected question frames.",
    selection: "Dev examples inspected before freezing the rules. Historical test summaries were known. This is a repeated benchmark.",
    scores }, null, 2));
}
