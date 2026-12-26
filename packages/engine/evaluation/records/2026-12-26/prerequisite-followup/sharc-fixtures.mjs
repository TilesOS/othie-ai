import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { meaningfulTerms } from "../../../../dist/src/retrieval/terms.js";

const prior = JSON.parse(await readFile(new URL("../../2026-12-13/event-condition-followup/checks/sharc-fallback.json", import.meta.url)));
const sha = (value) => createHash("sha256").update(value).digest("hex");

// Only trim request language in a first-person question. Preserve deictic
// references, where the reader needs the snippet to identify the subject.
const frame = /^(?:can|could|may|might|should|must|do|did|will|would|am)\s+i\s+(?:still\s+)?(?:(?:be able to|have to|need to|be)\s+)?(?:get|receive|claim|pay|apply for|qualify for|eligible for|entitled to|make (?:a )?(?:new )?claim for)\s+(.+)$/iu;
const qualifier = /\s+(?:if|when|while|before|after|unless|because|in|as|with|without|from|on|for|to)\s+/iu;
const singular = (term) => term.replace(/([^aeiou])ies$/u, "$1y")
  .replace(/(ss|sh|ch|x|z)es$/u, "$1").replace(/(?<![suia])s$/u, "");

export function questionSubject(question) {
  const tail = frame.exec(question.trim().replace(/\s+/gu, " "))?.[1];
  if (!tail || /^(?:this|that|these|those|it|them)\b/iu.test(tail)) return [];
  return meaningfulTerms(tail.split(qualifier, 1)[0]).filter((word) => word !== "any" && word !== "some");
}

export function decide(question, snippet) {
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
const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export async function sharcFixtures(dev, test, train) {
  const seenQuestions = new Set(), seenSnippets = new Set();
  const inputs = {};
  for (const [split, path] of Object.entries({ dev, test, train })) {
    if (!path) continue;
    const bytes = await readFile(path);
    const frozen = prior.scores[split];
    const transfer = split === "train";
    assert.equal(sha(bytes), transfer ? "d37d349758a69644fbf49827b1a0893f6099752b0ccc9c7e29bd315e5228429c"
      : frozen.split_sha256, split + " split changed");
    const pairs = new Map();
    const excluded = new Set();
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
      pairs.set(key, { utterance_id, question, snippet, relevant, answer });
    }
    if (!transfer) assert.equal(pairs.size, frozen.unique_context_free_pairs);
    inputs[split] = { split_sha256: sha(bytes), rows: [...pairs.values()], excluded: excluded.size };
  }
  return inputs;
}
