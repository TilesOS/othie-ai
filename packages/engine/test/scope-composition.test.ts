import { expect, it } from "vitest";
import { queryScopeOptions } from "../src/evaluation/query-scope.js";
import { scopeCompositionCases, scopeCompositionDocuments } from "../src/evaluation/scope-composition-cases.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

function admission(id: string) {
  const scenario = scopeCompositionCases.find((item) => item.id === id)!;
  return subjectAdmission(scenario.query, scopeCompositionDocuments, "composition");
}

it("grounds an unfamiliar verb in the same source predicate as its object", () => {
  expect(admission("unfamiliar-verb-only-in-source-conjunct").clauses[0]?.action_bindings).toMatchObject([
    { verb: "clean", assertions: [{ source: "casting-tools.md" }] },
    { verb: "hone", object: ["tool", "edge"], assertions: [{ source: "casting-tools.md" }] },
  ]);
  expect(admission("linked-verb-object-noop").admitted).toEqual([]);
});

it("keeps explicit condition markers attached and inherits the marker across bare temporal alternatives", () => {
  expect(admission("conjunction-with-alternative").clauses[0]?.action_bindings?.[0]).toMatchObject({
    requested_triggers: [
      { marker: "after", terms: ["cleaning"] },
      { marker: "before", terms: ["restocking"] },
      { marker: "after", terms: ["maintenance"], alternative: true },
    ],
  });
  expect(admission("shared-marker-alternatives").clauses[0]?.action_bindings?.[0]).toMatchObject({
    requested_triggers: [
      { marker: "after", terms: ["loading"] },
      { marker: "after", terms: ["unloading"], alternative: true },
    ],
  });
});

it("matches the frozen composition corpus before packing", () => {
  for (const scenario of scopeCompositionCases) {
    expect(admission(scenario.id).admitted.sort(), scenario.id).toEqual([...scenario.sources].sort());
  }
  expect(queryScopeOptions(["--out", "x", "--corpus", "scope-composition", "--candidate", "scope-composition"]).candidate)
    .toBe("scope-composition");
});
