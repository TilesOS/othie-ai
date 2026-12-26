import { expect, it } from "vitest";
import { evidenceUnits } from "../src/ingestion/sentences.js";
import { packContext } from "../src/context/packing.js";
import { configSchema } from "../src/config.js";
import { countTokens } from "../src/tokenizer.js";
import { join } from "node:path";

it("copies a qualified span with its original separators and skips empty segments", () => {
  const span = "Employees receive twenty days.  Except contractors.\r\n\r\n\tThis limit includes holidays.";
  expect(evidenceUnits("  " + span + " \n\n Records are archived. ")).toEqual([span, "Records are archived."]);
  expect(evidenceUnits(" \r\n ")).toEqual([]);
});

it("cites the exact qualified excerpt in the brief and escapes it in the counted XML", () => {
  const root = process.cwd();
  const profile = configSchema.parse({ version: 1, profiles: {
    company: { sources: [{ root }], permitted_exports: "rules_and_excerpts" },
  } }).profiles.company!;
  const text = "File receipts for trains & buses.\n\n  Unless the fare is below $5.";
  const excerpt = { id: "c", documentId: "d", revisionId: "v", profile: "company", sourcePath: join(root, "fares.md"),
    sourceRole: "reference" as const, authorityPriority: 80, retrievalWeight: 1, heading: "Travel", location: "lines 2-4",
    text: "Travel\n" + text, contentHash: "fixture", tokenCount: countTokens(text, "o200k_base") };
  const result = packContext("company", profile, { query: "fare", max_tokens: 200 },
    { rules: [], excerpts: [excerpt], keywordAvailable: true, vectorAvailable: false }, true, { corpus: 1, rules: 0 });
  expect(result.brief.permitted_excerpts).toHaveLength(1);
  expect(result.brief.permitted_excerpts[0]).toMatchObject({ text, citation: { source: "s1/fares.md", at: "lines 2-4" } });
  expect(result.text).toContain(text.replace("&", "&amp;") + '<citation source="s1/fares.md" at="lines 2-4"/>');
  expect(result.status.tokenCount).toBe(countTokens(result.text, "o200k_base"));
  expect(result.status.tokenCount).toBeLessThanOrEqual(200);
});
