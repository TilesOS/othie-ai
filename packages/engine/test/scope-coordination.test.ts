import { expect, it } from "vitest";
import { queryScopeOptions } from "../src/evaluation/query-scope.js";
import { scopeCoordinationCases, scopeCoordinationDocuments } from "../src/evaluation/scope-coordination-cases.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

function admission(id: string) {
  const scenario = scopeCoordinationCases.find((item) => item.id === id)!;
  return subjectAdmission(scenario.query, scopeCoordinationDocuments, "coordination");
}

it("keeps alternative trigger branches separate from conjunctive conditions", () => {
  expect(admission("alternative-requested-triggers").clauses[0]?.action_bindings?.[0]).toMatchObject({
    requested_triggers: [
      { marker: "before", terms: ["opening"] },
      { marker: "after", terms: ["closing"], alternative: true },
    ],
  });
  expect(admission("alternative-is-not-conjunction").admitted).toEqual([]);
  expect(admission("request-conjunction").admitted).toEqual(["bin-racks.md"]);
});

it("preserves the explicit event action and traces descriptive antecedents verbatim", () => {
  expect(admission("explicit-action-in-event").admitted).toEqual(["service-call.md"]);
  expect(admission("abbreviated-event").admitted.sort()).toEqual(["maintenance-work.md", "service-call.md"]);
  expect(admission("event-in-descriptive-sentence").clauses[0]?.action_bindings?.[0]).toMatchObject({
    trigger_candidates: [{
      source: "ink-tray.md", status: "matched",
      antecedents: [{
        text: "Ink cartridge replacement takes place at the north station.",
        trigger: { marker: "after", terms: ["replace", "ink", "cartridge"] },
      }],
    }],
  });
});

it("matches the frozen coordination corpus before packing", () => {
  for (const scenario of scopeCoordinationCases) {
    expect(admission(scenario.id).admitted.sort(), scenario.id).toEqual([...scenario.sources].sort());
  }
  expect(queryScopeOptions(["--out", "x", "--corpus", "scope-coordination", "--candidate", "scope-coordination"]).candidate)
    .toBe("scope-coordination");
});
