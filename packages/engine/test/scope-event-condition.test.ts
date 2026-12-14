import { expect, it } from "vitest";
import { scopeEventConditionCases, scopeEventConditionDocuments } from "../src/evaluation/scope-event-condition-cases.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

function admission(id: string) {
  const scenario = scopeEventConditionCases.find((item) => item.id === id)!;
  return subjectAdmission(scenario.query, scopeEventConditionDocuments, "event-condition");
}

it("keeps both event objects under the shared marker on one predicate", () => {
  const bindings = admission("shared-marker-conjunctive-full-match").clauses[0]?.action_bindings;
  expect(bindings).toHaveLength(1);
  expect(bindings?.[0]).toMatchObject({
    trigger_candidates: [{ status: "matched", triggers: [
      { marker: "after", terms: ["inspection", "of", "press"] },
      { marker: "after", terms: ["drying", "sleeve"] },
    ] }],
  });
  expect(admission("shared-marker-disjunctive-is-not-conjunctive").admitted).toEqual([]);
});

it("retains the trailing prerequisite on each branch of an explicit alternative", () => {
  expect(admission("trailing-precondition-governs-both-alternatives").admitted).toEqual(["channel-log.md"]);
  expect(admission("trailing-prerequisite-second-alternative").admitted).toEqual(["manual-log.md"]);
  expect(admission("trailing-prerequisite-incompatible").admitted).toEqual([]);
});

it("matches the frozen condition controls before packing", () => {
  for (const scenario of scopeEventConditionCases) {
    expect(admission(scenario.id).admitted.toSorted(), scenario.id).toEqual(scenario.sources.toSorted());
  }
});
