import { join } from "node:path";
import { expect, it } from "vitest";
import { configSchema } from "../src/config.js";
import { packContext } from "../src/context/packing.js";
import { escapeXml } from "../src/context/xml.js";
import { countTokens } from "../src/tokenizer.js";
import type { ChunkRecord } from "../src/types.js";

const root = process.cwd();
const profile = configSchema.parse({ version: 1, profiles: {
  company: { sources: [{ root }], permitted_exports: "rules_and_excerpts" },
} }).profiles.company!;

function chunk(text: string, name = "fares"): ChunkRecord {
  return { id: name, documentId: name, revisionId: name + "v", profile: "company", sourcePath: join(root, name + ".md"),
    sourceRole: "reference", authorityPriority: 80, retrievalWeight: 1, heading: "Travel", location: "lines 2-8",
    text: "Travel\n" + text, contentHash: "fixture", tokenCount: countTokens(text, "o200k_base") };
}

function pack(excerpts: ChunkRecord[], limit: number, maxChars = 100_000) {
  const configured = { ...profile, safeguards: { ...profile.safeguards, max_response_chars: maxChars } };
  const result = packContext("company", configured, { query: "ticket refunds", max_tokens: limit },
    { rules: [], excerpts, keywordAvailable: true, vectorAvailable: false }, true, { corpus: 1, rules: 0 });
  expect(countTokens(result.text, "o200k_base")).toBe(result.status.tokenCount);
  expect(result.status.tokenCount).toBeLessThanOrEqual(limit);
  expect(result.text.length).toBeLessThanOrEqual(maxChars);
  expect(result.text).toContain(` omitted="${result.status.omittedItems}"`);
  expect(result.brief.context_text).toBe(result.text);
  return result;
}

const text = "Retain the original receipt.  Submit it to finance.\r\n\r\nRail & bus ticket refunds require approval.\nExcept for delays.  Keep a copy.";

it("recovers all whole units of a partial excerpt using one original span at a tight budget", () => {
  const result = pack([chunk(text)], 170);
  expect(result.brief.permitted_excerpts).toEqual([
    { id: "e1", text, citation: { source: "s1/fares.md", at: "lines 2-8" } },
  ]);
  expect(result.text).toContain("<excerpt>" + escapeXml(text) + '<citation source="s1/fares.md" at="lines 2-8"/></excerpt>');
  expect(result.status.omittedItems).toBe(0);
});

it("keeps original sentence ranking when there is room or the full span cannot fit", () => {
  const first = "Rail & bus ticket refunds require approval.\nExcept for delays.";
  const full = pack([chunk(text)], 500);
  expect(full.brief.permitted_excerpts).toHaveLength(4);
  expect(full.brief.permitted_excerpts[0]?.text).toBe(first);
  const long = "Separate" + " terms".repeat(200) + ". " + first;
  const limited = pack([chunk(long)], 170);
  expect(limited.brief.permitted_excerpts.map((item) => item.text)).toEqual([first]);
  expect(limited.status.omittedItems).toBe(1);
});

it("leaves other sources omitted and never includes an indexed heading in the recovered quote", () => {
  const result = pack([chunk(text), chunk("Other" + " conditions".repeat(160) + ".", "fees")], 170);
  expect(result.brief.permitted_excerpts.map((item) => item.text)).toEqual([text]);
  expect(result.text).not.toContain("Travel");
  expect(result.text).not.toContain("fees.md");
  expect(result.status.omittedItems).toBe(1);
});

it("does not use compact token counts to bypass the character cap", () => {
  const spaced = text.replace("  ", " ".repeat(1100));
  const result = pack([chunk(spaced)], 170, 1000);
  expect(result.status.omittedItems).toBeGreaterThan(0);
  expect(result.brief.permitted_excerpts.every((item) => !item.text.includes(" ".repeat(1100)))).toBe(true);
});

it("keeps separate chunk locations and skips a passage with deduplicated overlap", () => {
  const first = chunk("Retain the original receipt.");
  const next = { ...chunk(text), id: "next", location: "lines 8-12" };
  const result = pack([first, next], 170);
  expect(result.brief.permitted_excerpts.map((item) => item.citation.at)).toEqual(["lines 2-8", "lines 8-12", "lines 8-12"]);
  expect(result.text.match(/Retain the original receipt/gu)).toHaveLength(1);
  expect(result.status.omittedItems).toBe(1);
});

it("preserves a preceding excerpt and its source when the second chunk is completed", () => {
  const original = "Rail tickets need a receipt.";
  const result = pack([chunk(original, "first"), chunk(text, "second")], 170);
  expect(result.brief.permitted_excerpts.map(({ text, citation }) => [citation.source, text])).toEqual([
    ["s1/first.md", original], ["s1/second.md", text],
  ]);
  expect(result.status.omittedItems).toBe(0);
});

it("does not expand a single hit when there is no repeated citation to combine", () => {
  const result = pack([chunk(text)], 130);
  expect(result.brief.permitted_excerpts.map((item) => item.text)).toEqual([
    "Rail & bus ticket refunds require approval.\nExcept for delays.",
  ]);
  expect(result.status.omittedItems).toBe(3);
});
