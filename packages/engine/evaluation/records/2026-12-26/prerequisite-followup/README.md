# Policy prerequisite evaluation

Recorded December 26, 2026 UTC on macOS with Node.js 24.18.0. Commit
`4812464` freezes 17 documents and 28 prompts. The first ten prompts and
first eight documents reproduce the December 13 probes. The remaining
controls distinguish local and shared conditions, event lists and object
lists. Commit `e2b6797` puts the action comparisons in one ordered list.
Commit `63b0848` adds the opt-in prerequisite comparison. Production
retrieval stays unchanged.

| New corpus per export mode across two repeats | Event condition | Prerequisite |
| --- | ---: | ---: |
| Complete positive evidence | 20/34 | 34/34 |
| Exact positive evidence | 20/34 | 34/34 |
| No evidence on unrelated requests | 16/22 | 22/22 |

The candidate passes 1,608/1,608 exact checks on 402 prompts across 15
corpora. Both modes pass all nine matched pairs in both repeats. On the
original eight documents the earlier comparison still passes seven of the
ten probes and the candidate passes all ten. Each repeat uses fresh stores.
Repeated exports of a prompt share its judgment.

A comma after a temporal choice lets the candidate carry a trailing
prerequisite across both alternatives, including when “either” is absent.
Conditions written inside one alternative stay local. The candidate splits
paired positive conditions with separate subjects and preserves a shared
determiner in short object lists such as “the wrench and sanding block.”

## Later probes

On [14 later cases](checks/admission-probes.json) the candidate passes nine
and the earlier comparison passes seven. Three corrections and one regression
account for the difference. “Collecting the cartons and sealing boxes” now
loses the second event. Both comparisons split “washing machine parts” into
a false event, miss two branches of a disjunctive prerequisite, and miss
paired plural conditions without determiners. The same author prepared the
controls, candidate and probes. These checks measure source admission before
packing. Independent structured judgments and native latency remain open.

The [run](run.json) retains outcomes for both comparisons, matched pairs,
fixture and report digests, and admission decisions. The [verbatim rows](prerequisite-evidence.jsonl)
cover both modes of the first repeat on the new corpus.

## Replay

```sh
npm run build --workspace=@othie/engine
run_dir=$(mktemp -d)
for corpus in qualified-bindings scope-transfer scope-reference scope-contrast scope-request scope-subject scope-position scope-action scope-predicate scope-trigger scope-event scope-coordination scope-composition scope-event-condition scope-prerequisite; do
  rc=0
  node packages/engine/dist/src/evaluation/query-scope.js --corpus "$corpus" \
    --candidate scope-prerequisite --out "$run_dir/$corpus" --repeats 2 || rc=$?
  if [ "$rc" -gt 1 ] || [ ! -f "$run_dir/$corpus/prerequisite-candidates.json" ]; then
    exit 1
  fi
done
node packages/engine/evaluation/records/2026-12-26/prerequisite-followup/verify-evidence.mjs "$run_dir"
```

All 15 commands return 1 for failed lexical baselines. The verifier requires
completed summaries and checks 184 archived report digests. That includes
the event condition and composition reports on all 14 earlier corpora and
12 more reports on each of the first 13. Only timing fields drop out of
report hashes. It recomputes admission, per-mode scores and source membership
for both comparisons, checks repeat stability, and verifies each exported
quote beside its citation after XML escaping and the 500-token limit.

## Question subject protocol

The [ShARC comparison](probe-sharc-subject.mjs) uses the December 13 file
hashes, deduplication, labels and lexical baseline. It scores one
question/snippet pair at a time. The primary comparison requires evidence for
at least one word of an explicit multiword subject after a first-person
request phrase. It keeps ordinary lexical admission for short subjects and
references such as “this loan.” A second comparison also checks one-word
subjects. A third allows singular-normalized subject overlap to recover
pairs without any exact overlap.

Preservation means zero previously admitted relevant pairs lost on each
split. Count new irrelevant admissions separately. On dev all three rules
retain 69/69 relevant pairs. The primary comparison rejects five more
irrelevant snippets and the other two reject seven more. Dev examples and
historical test totals were available during design. Freeze the comparisons
before computing the new test decisions.

### Frozen dev and test comparison

Commit `fda9e4a` freezes the rules before the new test run. The December 13
comparison reproduces byte for byte. The prerequisite strategy agrees with
lexical overlap on all 960 pairs, and none enters structured action matching.

| Rule | Dev recall | Dev rejections | Test recall | Test rejections | Test mixed questions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Exact lexical overlap | 69/69 | 118/138 | 238/251 | 418/502 | 60/86 |
| Multiword subject | 69/69 | 123/138 | 238/251 | 437/502 | 62/86 |
| Explicit subject of any length | 69/69 | 125/138 | 237/251 | 448/502 | 64/86 |
| Subject with inflection recovery | 69/69 | 125/138 | 237/251 | 444/502 | 61/86 |

The primary comparison rejects 19 of the 84 overlapping irrelevant test
snippets with no lost positives or new false positives. It still misses
13 relevant snippets and admits 65 irrelevant ones. Both broader rules
treat “now” in “Can I claim now?” as the subject and lose a relevant
snippet. Inflection recovery adds four false positives. A mixed question
has both relevant and irrelevant snippets and passes only if every pair
is classified correctly. The [results](checks/sharc-subject.json) include
decision digests and regression IDs.

```sh
record=packages/engine/evaluation/records/2026-12-26/prerequisite-followup
sharc_dir=$(mktemp -d)
curl -fsSL https://sharc-data.github.io/data/sharc1-official.zip -o "$sharc_dir/sharc.zip"
for split in dev test train; do
  unzip -p "$sharc_dir/sharc.zip" "sharc1-official/json/sharc_$split.json" > "$sharc_dir/sharc_$split.json"
done
node "$record/probe-sharc-subject.mjs" "$sharc_dir/sharc_dev.json" "$sharc_dir/sharc_test.json" > "$sharc_dir/replay.json"
cmp "$sharc_dir/replay.json" "$record/checks/sharc-subject.json"
```

[Dataset](https://sharc-data.github.io/data.html) · [Study](https://aclanthology.org/D18-1233/)

### Transfer protocol

Apply the frozen rules without tuning to the official training file
(`d37d349758a69644fbf49827b1a0893f6099752b0ccc9c7e29bd315e5228429c`).
Exclude a pair if either its question or its snippet appeared anywhere in
dev or test after Unicode NFKC normalization, lowercasing and collapsing
non-alphanumeric runs to spaces. Use the same context, labels, deduplication
and zero-loss criterion. This checks new wording in the same dataset. Similar
topics and sources can still overlap.

The filter excludes 1,307 context-free training pairs and retains 577.
The primary rule again preserves every relevant lexical hit, rejecting
eight additional irrelevant snippets. These are single-pair decisions.

| Rule on disjoint wording | Recall | Rejections | Exact mixed questions |
| --- | ---: | ---: | ---: |
| Exact lexical overlap | 209/221 | 308/356 | 103/152 |
| Multiword subject | 209/221 | 316/356 | 109/152 |
| Explicit subject of any length | 209/221 | 321/356 | 112/152 |
| Subject with inflection recovery | 210/221 | 320/356 | 111/152 |
| Prerequisite | 206/221 | 308/356 | 103/152 |
| Prerequisite with multiword filter on fallback | 206/221 | 316/356 | 109/152 |

Three pairs enter structured action matching. All three share **one**
permission question. Each snippet introduces a list with “You need permission
to” followed by the action. Both structured comparisons find the request
and zero matching assertions. The reference answers ask follow-up questions,
so all three snippets count as relevant. No requested trigger is present.
These examples expose a source parsing gap and provide no direct evidence
about shared prerequisites. The last two rows are diagnostic comparisons
added after observing the structured cases. The
[transfer record](checks/sharc-transfer.json) retains their IDs and decisions.

```sh
node "$record/probe-sharc-subject.mjs" "$sharc_dir/sharc_dev.json" "$sharc_dir/sharc_test.json" \
  "$sharc_dir/sharc_train.json" > "$sharc_dir/transfer.json"
cmp "$sharc_dir/transfer.json" "$record/checks/sharc-transfer.json"
```

## Grouped retrieval and packing protocol

Group each split by exact question, with one profile per question containing
only its labeled snippets. Use identical inputs and decisions to the single-pair
comparison. Seed one whole chunk per snippet, first as reference material,
then as a manually supplied verbatim rule. Repeat in fresh stores with reversed
question order, keeping source order stable. Providers stay disabled.

Compare unfiltered retrieval with the frozen multiword rule applied to the
ranked candidates. Check the unfiltered output against the engine's normal
context call. Separately measure the prerequisite comparison over each group
and its combination with the multiword filter on unstructured requests.
Require full expected sentences, exact source membership, verbatim citations,
no evidence for all-irrelevant groups and the 500-token limit. Report any
previously complete positive that loses evidence. This adds a strict
whole-snippet diagnostic to the published pair labels. It does not measure
answer quality or the minimum evidence needed to answer a question.

The [original grouped replay](checks/sharc-packing-before.json) covers 809
question groups and 1,537 pairs. The unfiltered engine exports nine
excerpts that do not occur verbatim in their seeded snippets across one
pass of the three splits. The engine replaces two spaces in one case and
a blank line in eight cases with a single space between a statement and
a qualification. Both repeats reproduce the results. Rules-only exports
have no such mismatches. The record retains hashes of affected questions,
full output decisions and whitespace-normalized evidence. The exact gate
uses the unmodified snippet.
