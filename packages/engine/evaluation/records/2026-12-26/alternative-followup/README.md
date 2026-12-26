# Policy alternatives, permission requirements and grouped evidence

Recorded on December 26, 2026 UTC with Node.js 24.18.0 on macOS. All
comparisons here run with model providers disabled. Production source
selection stays unchanged.

## Grouped losses

The [loss replay](probe-sharc-losses.mjs) reproduces all six grouped row
digests from the [previous replay](../prerequisite-followup/checks/sharc-packing.json)
and its four strategies. Fresh stores in reverse question order give
identical decisions and intervention results. Grouping, source order,
labels, full-sentence coverage, verbatim XML citations and the 500-token
cap are unchanged. The [trace](checks/sharc-losses.json) maps each
question hash and local source name to ShARC utterance IDs.

The first table counts each of 170 positive test questions once, at
the earliest stage where any required evidence is missing. Every ranked
source across all three splits and both modes agrees with the exact
lexical-overlap decision. Thirteen relevant test snippets in 12 questions
have no overlap.

| Test comparison | Missing at ranking | Lost during admission | Lost during packing | Complete |
| --- | ---: | ---: | ---: | ---: |
| Engine excerpts | 12 | 0 | 9 | 149 |
| Prerequisite excerpts | 12 | 12 | 6 | 140 |
| Engine rules | 12 | 0 | 2 | 156 |
| Prerequisite rules | 12 | 12 | 2 | 144 |

### Competing sources

All 15 displaced snippets pass alone. Each of the 12 affected questions
uses subject selection without action bindings. It prefers the longest
matching phrase of two or more normalized terms. When there is no such
phrase, it keeps the sources tied for the most distinct matching terms.
All sources retained in these 12 groups are relevant. Three questions
already had incomplete engine excerpts, explaining the nine newly
incomplete excerpt results versus twelve for rules.

Each source number is local to its question, so 3 means `d3.md`. The
right side of each arrow lists the rivals that individually excluded
the source on its left in two-document trials. A rival can lose to a
third document in the full group. Spaces indicate a phrase and plus
signs separate individual terms.

| Question hash prefix | Selected words | Displaced source ← sufficient rivals | Newly incomplete |
| --- | --- | --- | --- |
| 092e3056 | send dispute form | 3 ← 0, 1 | Both |
| dc6d8c25 | purchase amount | 0 ← 1 / 2 ← 0, 1 / 3 ← 0, 1 | Rules |
| d4895c35 | apply + other + funding | 1 ← 3 / 5 ← 1, 3 | Both |
| 2e2fae30 | change + get | 0 ← 1, 2 | Both |
| 94714a17 | get national minimum wage | 0 ← 1 | Both |
| 89990265 | benefit cap limit amount | 2 ← 0 | Both |
| ca313696 | grow + plants + marijuana | 1 ← 0 | Both |
| 6effffa9 | turn headlight | 2 ← 0 | Both |
| 21f4a386 | possess + marijuana | 3 ← 1, 2 | Rules |
| 5e9b5978 | while behind wheel vehicle | 1 ← 0 | Both |
| 237e1e64 | jsa + get + abroad | 2 ← 0 | Rules |
| a4d86386 | get national living wage | 0 ← 1 | Both |

Twenty of the 21 sufficient rivals are relevant. The exception is
`d1.md` for `2e2fae30`. Removing one rival from the full group restores
nine displaced sources. Removing all individually sufficient rivals for
each target restores all 15. These interventions use labels only for
diagnosis. Removing other required sources would itself fail recall.

### Packing

Counting each required snippet separately also captures losses on
questions that were already incomplete. Each row accounts for all 251
relevant test snippets.

| Test comparison | Not ranked | Filtered out | Entirely omitted in packing | Partially exported | Complete |
| --- | ---: | ---: | ---: | ---: | ---: |
| Engine excerpts | 13 | 0 | 17 | 9 | 212 |
| Prerequisite excerpts | 13 | 15 | 16 | 7 | 200 |
| Engine rules | 13 | 0 | 13 | 0 | 225 |
| Prerequisite rules | 13 | 15 | 13 | 0 | 210 |

Every snippet lost during test packing fits alone. Removing all
irrelevant candidates from the ranked list restores **zero** of these
snippets at 500 tokens. The first two rows include partial sources where
at least one expected sentence is absent. Rules use one whole snippet
per rule. Question `042ce1b3` alone has 17 required snippets and loses
11 in each mode, including one partial excerpt. The whole-snippet gate
goes beyond the dataset labels. It does not measure the minimal text
needed to answer a question.

## Next comparison protocol

Keep the existing four strategies as fixed baselines. Compare the
permission candidate on single pairs and on groups. In a second grouped
comparison, retain structured decisions for requests with action bindings.
For other questions evaluate admission per snippet and intersect with
the frozen multiword filter. Keep the ranked order and pack all retained
sources together. Report previously complete questions lost, exact
positives gained and lost, additional source memberships and no-ops.
The test failures above and the three training permission pairs were
known during design.

### Permission and per-source results

The [comparison](probe-sharc-permission.mjs) preserves all original grouped
row hashes and gets identical results in both question orders. On the
single pairs, neither dev nor test exercises structured matching. The
training subset has three structured pairs for one question. Permission
requirements recover two relevant snippets. The remaining list says
“medicines” where the request says “drug.” A matching document heading
does not establish which objects its permission list covers. The third
snippet is missing before packing in both modes. The combined filter
retains 208/221 positives and rejects 316/356 irrelevant pairs, against
206 and 316 for prerequisite with the same filter. The multiword filter
alone retains 209 and rejects 316. No requested trigger is exercised.
[Single and grouped decisions](checks/sharc-permission.json)

| Test comparison with multiword filter | Complete positives | Exact positives | Additional positive sources | No-ops |
| --- | ---: | ---: | ---: | ---: |
| Grouped excerpts | 140/170 | 139/170 | 1 | 234/275 |
| Per-source excerpts | 149/170 | 131/170 | 21 | 234/275 |
| Grouped rules | 144/170 | 143/170 | 1 | 234/275 |
| Per-source rules | 156/170 | 138/170 | 21 | 234/275 |

Per-source selection restores nine and twelve complete positives,
respectively. It gains seven and ten exact positives while losing 15
in each mode. The dev and test evidence matches the multiword filter
alone. On the training subset it loses the permission question compared
with that filter. Removing competition alone does not solve precision.
