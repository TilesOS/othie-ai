import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { countTokens } from "../../../../dist/src/tokenizer.js";
import { escapeXml } from "../../../../dist/src/context/xml.js";
import { digest, reportDigest, stable } from "../prerequisite-followup/scope-evidence.mjs";

const [before, after, ...extra] = process.argv.slice(2);
assert(before && after && !extra.length, "Usage: node probe-scope-packing.mjs <before> <after>");
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const original = await json(new URL("run.json", import.meta.url));
const result = { protocol: "scope-excerpt-recovery-v1", unchanged_reports: 0, changed_reports: [], changed_rows: 0 };
const hash = (name, value) => name === "summary.json" ? digest(value)
  : name === "results.json" ? digest(value.map(stable)) : reportDigest(value);
const scores = ({ text, evidence, ...rest }) => stable(rest);
const packing = "../context/packing.js";
for (const [corpus, { fixture_sha256, report_hashes }] of Object.entries(original.corpora)) {
  const read = (name) => Promise.all([before, after].map((path) => json(join(path, corpus, name))));
  const [first, second] = await read("protocol.json");
  assert.equal(first.fixture_sha256, fixture_sha256);
  assert.equal(second.fixture_sha256, fixture_sha256);
  assert.deepEqual(first.cases, second.cases);
  assert.deepEqual(first.documents, second.documents);
  assert.deepEqual({ ...first.artifacts, [packing]: second.artifacts[packing] }, second.artifacts);
  const packers = [first.artifacts[packing], second.artifacts[packing]];
  result.packer_sha256 ??= packers;
  assert.deepEqual(packers, result.packer_sha256);
  for (const [name, expected] of Object.entries(report_hashes)) {
    const [old, current] = await read(name);
    assert.equal(hash(name, old), expected, corpus + "/" + name);
    const actual = hash(name, current);
    if (actual === expected) {
      result.unchanged_reports++;
      continue;
    }
    const rows = current.rows ?? current;
    const prior = old.rows ?? old;
    assert.equal(rows.length, prior.length);
    const changes = new Map();
    for (const [index, row] of rows.entries()) {
      const previous = prior[index];
      if (digest(stable(row)) === digest(stable(previous))) continue;
      assert.equal(row.mode, "excerpts");
      assert.deepEqual(scores(row), scores(previous));
      assert.equal(row.text.match(/<citation /gu)?.length ?? 0, row.evidence.length);
      const count = countTokens(row.text, "o200k_base");
      assert(count <= 500);
      assert.equal(Number(/ tokens="(\d+)"/u.exec(row.text)?.[1]), count);
      for (const { source, quote } of previous.evidence) {
        assert(row.evidence.some((item) => item.source === source && item.quote.includes(quote)));
      }
      for (const { source, quote } of row.evidence) {
        const doc = first.documents.find((item) => "s1/" + item.name === source);
        assert(doc.text.includes(quote));
        const citation = '<citation source="' + source + '" at="lines 1-' + doc.text.split("\n").length + '"/>';
        assert(row.text.includes("<excerpt>" + escapeXml(quote) + citation));
        const earlier = previous.evidence.filter((item) => item.source === source);
        if (earlier.some((item) => item.quote === quote)) continue;
        const summary = { id: row.id, source, earlier_excerpts: earlier.length, relevant: row.expected_sources.includes(doc.name) };
        const key = digest(summary);
        if (!changes.has(key)) changes.set(key, { ...summary, occurrences: 0 });
        changes.get(key).occurrences++;
      }
      result.changed_rows++;
    }
    assert(changes.size);
    result.changed_reports.push({ corpus, name, sha256: actual, expansions: [...changes.values()] });
  }
}
console.log(JSON.stringify(result, null, 2));
