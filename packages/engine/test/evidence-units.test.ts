import { join } from "node:path";
import { expect, it } from "vitest";
import { chunkSections } from "../src/ingestion/chunker.js";
import { evidenceUnits } from "../src/ingestion/sentences.js";
import { packContext } from "../src/context/packing.js";
import { configSchema } from "../src/config.js";
import { validateExtractedRules } from "../src/rules/extractor.js";
import { countTokens } from "../src/tokenizer.js";

it("copies a qualified span with its original separators and skips empty segments", () => {
  const span = "Employees receive twenty days.  Except contractors.\r\n\r\n\tThis limit includes holidays.";
  expect(evidenceUnits("  " + span + " \n\n Records are archived. ")).toEqual([span, "Records are archived."]);
  const wrapped = "Staff may claim fares.\r\nSubject\r\nto manager approval.";
  expect(evidenceUnits(wrapped)).toEqual([wrapped]);
  expect(evidenceUnits(" \r\n ")).toEqual([]);
});

function chunks(text: string) {
  const config = configSchema.parse({ version: 1, ingestion: { chunk_tokens: 100, overlap_tokens: 30 },
    profiles: { company: { sources: [{ root: process.cwd(), role: "authoritative" }] } } });
  const profile = config.profiles.company!;
  return chunkSections({ sections: [{ text, heading: "Travel", location: "lines 2-9" }], documentId: "d",
    revisionId: "v", profileName: "company", sourcePath: join(process.cwd(), "travel.md"),
    profile, source: profile.sources[0]!, config });
}

it("keeps wrapped statements intact through chunking, extraction and excerpt selection", () => {
  const statement = "Employees must file\n  receipts within ten days.\n\nExcept for\nrail tickets.";
  const text = statement + "  Managers approve refunds.";
  const [chunk] = chunks(text);
  expect(chunk?.text).toBe("Travel\n" + text);
  expect(evidenceUnits(text)).toEqual([statement, "Managers approve refunds."]);
  const rules = validateExtractedRules({ rules: [{ category: "travel", applicability: "all", source_id: chunk!.id,
    first_sentence: 2, last_sentence: 2 }] }, [chunk!], false, "test");
  expect(rules[0]?.quotation).toBe(statement);
});

it("keeps list boundaries and copies overlapping windows from contiguous source spans", () => {
  expect(evidenceUnits("Coverage\n* First item\n* Second item\n\nNext paragraph"))
    .toEqual(["Coverage", "* First item", "* Second item", "Next paragraph"]);
  const text = Array.from({ length: 18 }, (_, i) => `Travel claim ${i} needs an original signed receipt.`).join("  \n");
  const windows = chunks(text);
  expect(windows.length).toBeGreaterThan(1);
  for (const [i, window] of windows.entries()) {
    const body = window.text.slice("Travel\n".length);
    expect(text).toContain(body);
    expect(window.tokenCount).toBe(countTokens(window.text, "o200k_base"));
    expect(window.tokenCount).toBeLessThanOrEqual(100);
    if (i) expect(windows[i - 1]!.text).toContain(evidenceUnits(body)[0]!);
  }
});

it("drops overlap before splitting or overflowing a qualified statement", () => {
  const small = "Travel receipts require a manager's signature.";
  const large = "Keep" + " records".repeat(88) + ". Except for contractors.";
  const windows = chunks(small + " " + large);
  expect(windows.map((chunk) => chunk.text)).toEqual(["Travel\n" + small, "Travel\n" + large]);
  expect(windows.every((chunk) => chunk.tokenCount <= 100)).toBe(true);
  const oversized = "Keep" + " records".repeat(150) + ". Except for contractors.";
  expect(chunks(small + " " + oversized).map((chunk) => chunk.text)).toEqual(["Travel\n" + small, "Travel\n" + oversized]);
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
