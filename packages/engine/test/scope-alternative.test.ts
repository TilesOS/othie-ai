import { expect, it } from "vitest";
import { queryScopeOptions } from "../src/evaluation/query-scope.js";
import { scopeAlternativeCases, scopeAlternativeDocuments } from "../src/evaluation/scope-alternative-cases.js";
import { eventTriggerGroups, eventTriggers } from "../src/evaluation/scope-event.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

const groups = (text: string) => eventTriggerGroups(eventTriggers(text, "alternative"))
  .map((branch) => branch.map(({ marker, terms }) => [marker, ...terms].join(" ")));

it("combines each temporal branch with each shared choice without swapping local prerequisites", () => {
  expect(groups("before loading if the ramp jams or after unloading if the crate tips, provided that sensors fail or gates close"))
    .toEqual([
      ["before loading", "if ramp jams", "provided that sensors fail"],
      ["before loading", "if ramp jams", "provided that gates close"],
      ["after unloading", "if crate tips", "provided that sensors fail"],
      ["after unloading", "if crate tips", "provided that gates close"],
    ]);
});

it("keeps the second local choice attached to its own time and preserves paired conditions", () => {
  expect(groups("before opening or after closing if sensors fail and doors lock or guards are removed")).toEqual([
    ["before opening"], ["after closing", "if sensors fail", "if doors lock"], ["after closing", "if guards are removed"],
  ]);
  expect(groups("if the gate or the latch sticks")).toEqual([["if gate or latch sticks"]]);
  expect(groups("unless alarms sound or gates close")).toEqual([["unless alarms sound or gates close"]]);
});

it("distinguishes bare plural event objects from compounds after a shared determiner", () => {
  expect(groups("after moving the rack and cutting boards")).toEqual([["after moving rack", "after cutting boards"]]);
  expect(groups("after moving the rack and cutting board handles")).toEqual([["after moving rack and cutting board handles"]]);
  expect(groups("after moving the rack and cutting the board handles")).toEqual([["after moving rack", "after cutting board handles"]]);
});

it("checks all frozen alternative judgments in the opt-in comparison", () => {
  const args = ["--out", "x", "--corpus", "scope-alternative"];
  expect(queryScopeOptions(args).candidate).toBeUndefined();
  expect(queryScopeOptions([...args, "--candidate", "scope-alternative"]).candidate).toBe("scope-alternative");
  for (const { query, id, sources } of scopeAlternativeCases) {
    const candidate = subjectAdmission(query, scopeAlternativeDocuments, "alternative");
    expect(candidate.admitted.toSorted(), id).toEqual(sources.toSorted());
  }
});
