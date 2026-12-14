# Policy event condition evaluation

Recorded December 13, 2026 on macOS with Node.js 24.18.0. Commit `90f2593`
freezes 19 synthetic documents and 24 prompts, including all 13 December 1
admission probes. Commit `37b414c` adds the evaluation-only event condition
arm. It keeps participial modifiers in passive subjects, binds objects
following event nouns, and applies shared temporal markers across events.
A comma-delimited prerequisite applies across explicitly marked alternatives.

| New corpus checks per export mode, two repeats | Request-composition | Request-event-condition |
| --- | ---: | ---: |
| Exact positive evidence | 16/32 | 32/32 |
| No-ops | 12/16 | 16/16 |

The candidate passes 1,496/1,496 exact-evidence checks across 14 corpora,
including all nine matched pairs in both export modes. All 13 December 1
probes pass in their original source set. The verifier checks the historical
output digests across all 13 earlier corpora, verbatim evidence, export source
membership, citations, and the 500-token cap.

The [later probes](checks/admission-probes.json) score 7/10 for the candidate and
4/10 for composition. Both miss a shared prerequisite on alternatives without
“either” and a shared prerequisite containing two conditions. The candidate
also introduces a false positive by reading “sanding block” as an event within
“moving the wrench and sanding block.” The same author prepared the controls,
candidate, and later probes. Independent structured judgments and native-host
latency acceptance remain open.

The [run record](run.json) contains scores, output digests, and individual
admission outcomes. The [verbatim evidence](event-condition-evidence.jsonl)
contains both export modes for all 24 new prompts.

## Replay

```sh
npm run build --workspace=@othie/engine
run_dir=$(mktemp -d)
for corpus in qualified-bindings scope-transfer scope-reference scope-contrast scope-request scope-subject scope-position scope-action scope-predicate scope-trigger scope-event scope-coordination scope-composition scope-event-condition; do
  rc=0
  node packages/engine/dist/src/evaluation/query-scope.js --corpus "$corpus" \
    --candidate scope-event-condition --out "$run_dir/$corpus" --repeats 2 || rc=$?
  if [ "$rc" -gt 1 ] || [ ! -f "$run_dir/$corpus/event-condition-candidates.json" ]; then
    exit 1
  fi
done
node packages/engine/evaluation/records/2026-12-13/event-condition-followup/verify-evidence.mjs "$run_dir"
```

The CLI reports failed lexical baselines with exit code 1. The verifier
checks the candidate and saved historical results from completed output.
