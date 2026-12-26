# Policy alternatives, permission requirements and grouped evidence

Recorded on December 26, 2026 UTC with Node.js 24.18.0 on macOS. All
comparisons here run with model providers disabled. Production source
selection stays unchanged.

## Frozen policy comparisons

Commit `0c80e9d` freezes the 14 earlier probes and 23 new controls.
Commit `834d2ed` adds 20 permission judgments. The alternative comparison
in `c82b485` keeps local conditions on their own temporal branch and
distributes a shared choice over all branches. It recognizes short
plural clauses and distinguishes bare plural event objects from some
compound nouns. Commit `d969061` adds explicit permission requirements
with direct objects or individual list items. A requirement for approval,
a grant and a prohibition are separate judgments. The evaluator now
uses the actual line count for multiline fixture citations.

| Per mode over two fresh stores | Prerequisite | Alternative | Permission |
| --- | ---: | ---: | ---: |
| Alternative positives, complete and exact | 20/46 | 46/46 | 46/46 |
| Alternative no-ops | 24/28 | 28/28 | 28/28 |
| Permission positives, complete and exact | 4/22 | 4/22 | 22/22 |
| Permission no-ops | 16/18 | 16/18 | 18/18 |

The permission comparison passes 1,836 exact checks on 459 prompts
across 17 corpora. It agrees with the alternative comparison on all
16 earlier corpora. Both pass nine matched pairs in each repeat and
mode, plus all 14 earlier probes in the original nine-document set.
Repeated outputs share labels. The [run](run.json) includes report
hashes, matched pairs, admissions and per-mode scores. The
[114 evidence rows](permission-evidence.jsonl) cover both modes of
the first repeat for all 57 new prompts. The [verifier](verify-evidence.mjs)
checks admission, scores, repeat stability, verbatim XML, line ranges,
token counts and 200 historical report digests. Only component timings
drop out of report hashes.

Commit `4c89f8f` freezes [18 later probes](checks/admission-probes.json).
Prerequisite passes nine, alternative eleven and permission twelve.
The final comparison misses plural subjects with modifiers, misreads
“boxing gloves” as an action and misses “sealing paper bags.” It also
misses a different requirement verb and a wrapped object. It treats a
noun inside a description of summaries as the object itself. The same
author prepared the cases and comparisons. None of these comparisons
has independent action and condition judgments or native latency approval.

## Grouped losses before excerpt recovery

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

## Per-source comparison before excerpt recovery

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

## Excerpt recovery

The 170-token [regression case](../../../../test/excerpt-recovery.test.ts)
lost the last sentence to repeated citation overhead. Commit `bdb27af`
records a [comparison](probe-sharc-recovery.mjs) that requires the original
ranked and exported source sets, source order, every earlier quotation
under the same citation, all exact positives, and the 500-token cap.
Both orders must agree in fresh stores.

In `f456dc2`, the first retry quotes the whole body of a partially
represented chunk if the expanded response fits. It expands a lone
hit in an irrelevant source for training question `4d0b3866`.
In the 17 synthetic corpora, 408 rows across 19 prompts in the earlier
strategies gain unrelated text. All involve just one selected excerpt
from the expanded chunk. Scores and source membership alone hide this.
[Initial ShARC trial](checks/sharc-recovery-unguarded.json) ·
[Initial scope changes](checks/scope-packing-unguarded.json)

Commit `189c4b2` limits the retry to chunks with at least two selected
excerpts and at least one omitted unit. It skips chunks containing
deduplicated units. A successful retry uses one contiguous span in source
order, including original whitespace and qualifications. The entire
response must fit the token and character limits. The omission count
tracks original units. No source is newly selected. Chunks omitted in
full stay omitted. The retry can still include unrelated sentences from
within a chosen chunk.

| Engine excerpts | Complete before | Complete after | Exact before | Exact after |
| --- | ---: | ---: | ---: | ---: |
| Dev | 59/60 | 59/60 | 57/60 | 57/60 |
| Test | 149/170 | 152/170 | 129/170 | 132/170 |
| Disjoint training subset | 165/181 | 168/181 | 128/181 | 130/181 |

The [guarded comparison](checks/sharc-recovery.json) retains all observed
gains on required snippets, removes the known irrelevant expansion, and
leaves rules-only XML unchanged. All 289 [scope report hashes](checks/scope-packing.json)
match the builds before recovery. On test, 216/251 required snippets
are now complete. Thirteen never rank, 17 are entirely omitted during
packing and five remain partial. Six questions with complete candidates
still lose evidence in packing. No-op outcomes stay fixed.

The [current grouped replay](checks/sharc-packing.json) also makes the
selection gap clearer. The prerequisite comparison now loses ten previously
complete test excerpt questions and twelve rules-only questions. Question
`237e1e64` now fits in engine excerpts but still loses a required source
under grouped selection. With the multiword filter, grouped permission
selection gets 142 complete and 141 exact excerpt positives. Per-source
selection gets 152 complete and 134 exact, with 21 additional source
memberships versus one. All single-pair results and rules-only results
are unchanged. The [diagnostic hashes](checks/recovered-diagnostics.sha256)
cover both updated analyses.

## Replay

Run from the repository root with Node.js 24.18.0. Use a new output
directory for each build. The CLI returns 1 when the original lexical
strategies fail. The verifier requires completed summaries and checks
each comparison separately.

```sh
record=packages/engine/evaluation/records/2026-12-26/alternative-followup
run_dir=$(mktemp -d)
npm run build --workspace=@othie/engine
for corpus in qualified-bindings scope-transfer scope-reference scope-contrast scope-request scope-subject scope-position scope-action scope-predicate scope-trigger scope-event scope-coordination scope-composition scope-event-condition scope-prerequisite scope-alternative scope-permission; do
  rc=0
  node packages/engine/dist/src/evaluation/query-scope.js --corpus "$corpus" \
    --candidate scope-permission --out "$run_dir/$corpus" --repeats 2 || rc=$?
  if [ "$rc" -gt 1 ] || [ ! -f "$run_dir/$corpus/permission-candidates.json" ]; then
    exit 1
  fi
done
node "$record/verify-evidence.mjs" "$run_dir" --recovered
```

Use the [same ShARC files](../prerequisite-followup/README.md#frozen-dev-and-test-comparison)
in `sharc_dir`. All three inputs are hash checked. The original timing
question regression and the earlier citation failures stay in the prior
record.

```sh
set -- "$sharc_dir/sharc_dev.json" "$sharc_dir/sharc_test.json" "$sharc_dir/sharc_train.json"
node "$record/../prerequisite-followup/probe-sharc-packing.mjs" "$@" > "$run_dir/packing.json"
cmp "$run_dir/packing.json" "$record/checks/sharc-packing.json"
node "$record/probe-sharc-losses.mjs" "$@" > "$run_dir/final-losses.json"
node "$record/probe-sharc-permission.mjs" "$@" > "$run_dir/final-permission.json"
checks="$PWD/$record/checks"
(cd "$run_dir" && shasum -a 256 -c "$checks/recovered-diagnostics.sha256")
```

For the before/after comparison, run the corpus loop and build in a
separate checkout of `bdb27af`. Set `before` to its output directory.
Omit `--recovered` there. That revision's loss and permission probes
reproduce `checks/sharc-losses.json` and `checks/sharc-permission.json`.
In that checkout, also run the first command below. Run the remaining
commands at the current revision with the same input paths. To replay
the rejected trial use `f456dc2` for the second build and the current
scope comparison script. Compare with the two `-unguarded.json` files.

```sh
node "$record/probe-sharc-recovery.mjs" before "$before/snapshot.json" "$@"
node "$record/probe-sharc-recovery.mjs" after "$before/snapshot.json" "$@" > "$run_dir/recovery.json"
cmp "$run_dir/recovery.json" "$record/checks/sharc-recovery.json"
node "$record/probe-scope-packing.mjs" "$before" "$run_dir" > "$run_dir/packing-comparison.json"
cmp "$run_dir/packing-comparison.json" "$record/checks/scope-packing.json"
```

The workspace build, typechecks, website lint and 375 deterministic
tests pass locally. The opt-in model test is skipped. The
[compiled adapters](checks/default-latency.json) pass 24/24 synthetic
delivery and deadline checks with 287–341 ms parent wall times.
Replay with `npm run eval:hook-default-latency -- --out "$(mktemp -d)/attempt" --repeats 3`.
This small synthetic workload does not exercise excerpt recovery,
native UI behavior or model consumption. Published CI remains separate.
