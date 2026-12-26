import { expect, it } from "vitest";
import { queryScopeOptions } from "../src/evaluation/query-scope.js";
import { scopePermissionCases, scopePermissionDocuments } from "../src/evaluation/scope-permission-cases.js";
import { subjectAdmission } from "../src/evaluation/scope-subject.js";

it("checks each permission judgment separately from grants and prohibitions", () => {
  const args = ["--out", "x", "--corpus", "scope-permission"];
  expect(queryScopeOptions(args).candidate).toBeUndefined();
  expect(queryScopeOptions([...args, "--candidate", "scope-permission"]).candidate).toBe("scope-permission");
  for (const { query, id, sources } of scopePermissionCases) {
    const candidate = subjectAdmission(query, scopePermissionDocuments, "permission");
    expect(candidate.admitted.toSorted(), id).toEqual(sources.toSorted());
  }
});

it("retains a contiguous list assertion and scopes triggers to the matching item", () => {
  const prefix = "You need permission to move:\r\n\r\n1. red crates after sorting\r\n2. blue bins before washing";
  const docs = [{ name: "packing.md", text: prefix + "\r\n\r\nOther tasks\r\n* green boxes" }];
  const request = (object: string) => subjectAdmission("Do I need permission to move " + object + "?", docs, "permission");
  expect(request("blue bins before washing").clauses[0]?.action_bindings?.[0]).toMatchObject({
    matched_by: ["permission-requirement"], assertions: [{ source: "packing.md", text: prefix }],
  });
  expect(request("blue bins after sorting").admitted).toEqual([]);
  expect(request("green boxes").admitted).toEqual([]);
});

it("keeps an unmatched requirement empty even when the title and a grant match", () => {
  const query = "Do I need permission to copy this report?";
  const docs = [{ name: "grant.md", text: "Staff may copy this report." },
    { name: "index.md", text: "# Copy this report\nYou need permission to copy:\n* signed receipts" }];
  expect(subjectAdmission(query, docs, "alternative").admitted).toEqual(["grant.md"]);
  expect(subjectAdmission(query, docs, "permission").admitted).toEqual([]);
});
