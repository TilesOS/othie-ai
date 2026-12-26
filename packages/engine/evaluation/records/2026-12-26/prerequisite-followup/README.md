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
