import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { basename } from "node:path";
import { escapeXml } from "../../../../dist/src/context/xml.js";
import { queryScopeScores } from "../../../../dist/src/evaluation/query-scope-metrics.js";
import { scoreQueryScope } from "../../../../dist/src/evaluation/query-scope.js";
import { subjectAdmission } from "../../../../dist/src/evaluation/scope-subject.js";
import { countTokens } from "../../../../dist/src/tokenizer.js";

export const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const digest = (value) => sha(JSON.stringify(value));
export const stable = ({ component_wall_ms, ...row }) => row;
export const reportDigest = (report) => digest({ ...report, rows: report.rows.map(stable) });
export const key = ({ id, repeat, mode }) => [mode, repeat, id].join("/");
export const modes = ["excerpts", "rules_only"];
export const repeats = [0, 1];

function verifyRow(row, scenario, documents, sources, scope) {
  const { assertions, admitted, terms, clauses } = row;
  assert.equal(row.strategy, "request-" + scope);
  assert.deepEqual(row.expected_sources, scenario.sources);
  assert.deepEqual({ clauses, terms, assertions, admitted }, subjectAdmission(scenario.query, documents, scope));
  assert.equal(row.query, terms.join(" ") || "?");
  assert.deepEqual(row.actual_sources, row.prepack_sources);
  assert(row.actual_sources.every((source) => admitted.includes(source)));
  assert.equal(row.text.match(/<citation /gu)?.length ?? 0, row.evidence.length);
  for (const { source, quote } of row.evidence) {
    assert.equal(source, "s1/" + basename(source));
    const original = sources.get(basename(source));
    assert(quote.trim() && original.includes(quote));
    const lines = original.split("\n").length;
    const item = row.mode === "excerpts" ? `<excerpt>${escapeXml(quote)}` : `<text verbatim="true">${escapeXml(quote)}</text>`;
    assert(row.text.includes(`${item}<citation source="${escapeXml(source)}" at="lines 1-${lines}"/>`));
  }
  for (const clause of clauses) for (const binding of clause.action_bindings ?? []) {
    for (const { source, text, antecedents } of [...binding.assertions, ...(binding.trigger_candidates ?? [])]) {
      const original = sources.get(source);
      assert(text.trim() && original.includes(text));
      for (const antecedent of antecedents ?? []) {
        assert(antecedent.text.trim() && original.includes(antecedent.text));
        assert(original.indexOf(antecedent.text) < original.lastIndexOf(text));
      }
    }
  }
  const tokens = countTokens(row.text, "o200k_base");
  assert(tokens <= 500 && row.citations_exact && row.cap_passed);
  assert.equal(Number(/ tokens="(\d+)"/u.exec(row.text)?.[1]), tokens);
  for (const [field, value] of Object.entries(scoreQueryScope(scenario, row.evidence, documents))) {
    assert.deepEqual(row[field], value);
  }
}

export function verifyComparison(protocol, scope, report) {
  const sources = new Map(protocol.documents.map(({ name, text }) => [name, text]));
  assert.equal(report.protocol, "scope-" + scope + "-v1");
  const byKey = new Map(report.rows.map((row) => [key(row), row]));
  assert.equal(byKey.size, report.rows.length);
  assert.equal(byKey.size, protocol.cases.length * modes.length * repeats.length);
  for (const scenario of protocol.cases) for (const mode of modes) for (const repeat of repeats) {
    const row = byKey.get(key({ mode, repeat, id: scenario.id }));
    assert(row, scenario.id);
    verifyRow(row, scenario, protocol.documents, sources, scope);
    assert.deepEqual(stable(row), { ...stable(byKey.get(key({ ...row, repeat: 0 }))), repeat });
  }
  assert.deepEqual(report.scores, modes.map((mode) => ({ mode, strategy: "request-" + scope,
    ...queryScopeScores(report.rows.filter((row) => row.mode === mode)) })));
  return byKey;
}
