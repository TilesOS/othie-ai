import { expect, it } from "vitest";
import { queryScopeOptions } from "../src/evaluation/query-scope.js";
import { eventTriggerGroups, eventTriggers } from "../src/evaluation/scope-event.js";
import { scopePrerequisiteCases, scopePrerequisiteDocuments } from "../src/evaluation/scope-prerequisite-cases.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

const groups = (text: string) => eventTriggerGroups(eventTriggers(text, "prerequisite"))
  .map((branch) => branch.map(({ marker, terms }) => [marker, ...terms].join(" ")));

it("keeps a shared object list intact but recognizes separate actions with their own objects", () => {
  expect(groups("before moving the wrench and sanding block")).toEqual([["before moving wrench and sanding block"]]);
  expect(groups("before moving the wrench and sanding the block")).toEqual([["before moving wrench", "before sanding block"]]);
  expect(groups("after cleaning and oiling")).toEqual([["after cleaning", "after oiling"]]);
});

it("adds the full shared prerequisite to each temporal alternative alongside its own conditions", () => {
  expect(groups("before opening if the bell rings or after closing if the lock jams, provided that the valve stalls and the light blinks"))
    .toEqual([
      ["before opening", "if bell rings", "provided that valve stalls", "provided that light blinks"],
      ["after closing", "if lock jams", "provided that valve stalls", "provided that light blinks"],
    ]);
  expect(groups("after washing or drying, if the meter fails and if the lamp flashes")).toEqual([
    ["after washing", "if meter fails", "if lamp flashes"],
    ["after drying", "if meter fails", "if lamp flashes"],
  ]);
});

it("preserves a compound subject and a negated conjunction as single conditions", () => {
  expect(groups("if the valve and the pump stall")).toEqual([["if valve and pump stall"]]);
  expect(groups("unless the valve stalls and the light blinks")).toEqual([["unless valve stalls and light blinks"]]);
});

it("keeps the new scope opt-in and checks the frozen sources before packing", () => {
  const args = ["--out", "x", "--corpus", "scope-prerequisite"];
  expect(queryScopeOptions(args).candidate).toBeUndefined();
  expect(queryScopeOptions([...args, "--candidate", "scope-prerequisite"]).candidate).toBe("scope-prerequisite");
  for (const { query, id, sources } of scopePrerequisiteCases) {
    const candidate = subjectAdmission(query, scopePrerequisiteDocuments, "prerequisite");
    expect(candidate.admitted.toSorted(), id).toEqual(sources.toSorted());
  }
});
