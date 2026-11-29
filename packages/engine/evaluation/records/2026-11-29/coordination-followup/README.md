# Policy coordination evaluation

Recorded November 29, 2026 on macOS with Node.js 24.18.0. Commit
`2d5202b` adds 20 synthetic documents and 24 prompts, including all ten
event admission probes. Commit `0553594` corrects a control whose added
sleeve-storage source met the original probe's trigger. The corrected
source still applies to the unqualified request and now tests exclusion
under a conflicting trigger. Both fixture commits precede the
evaluation-only `request-coordination` arm in `3b5c3ac`.

The candidate uses source predicates to recognize additional verbs in
coordinated requests and binds elided passives to their own subjects.
It represents trigger alternatives as separate groups and retains the
conditions within each group. It also resolves selected descriptive
antecedents and only expands ambiguous maintenance shorthand in the
request-to-evidence direction.

| New corpus checks per export mode, two repeats | Request-event | Request-coordination |
| --- | ---: | ---: |
| Complete positive recall | 22/34 | 34/34 |
| Exact positive evidence | 20/34 | 34/34 |
| No-ops | 12/14 | 14/14 |

The candidate passes 1,296/1,296 exact-evidence gates across twelve
corpora, including all nine matched pairs. It passes the ten prior
admission probes both in their original document set and in the expanded
corpus. Pre-packing and exported source membership agree in both modes,
and every citation and token-cap gate passes. The eleven earlier
corpora reproduce the archived baseline and candidate report digests
after component wall times are removed.

The candidate passes 6/12 later admission probes, up from 4/12 for the
event arm. It recovers a disjunction with a conjunctive branch and an
affirmative descriptive event. The six remaining misses cover an
unfamiliar verb seen only in a source conjunct, an adjective mistaken
for a participle, alternatives that share a trigger marker, a locative
description, fronted “either,” and a nominal event that names its
object. The same author prepared the fixtures, candidate and later probes.
Independent judgment and native-host latency remain open.

The [run record](run.json) contains scores, digests and follow-up
outcomes. The [verbatim evidence](coordination-evidence.jsonl) contains
both export modes for all 24 new prompts. The [verifier](verify-evidence.mjs)
recomputes source admission and scores and checks prior report digests.
The later prompts and judgments are in the [admission probe file](checks/admission-probes.json).

Build, workspace typechecks, website lint and 345 deterministic tests
pass. One opt-in real-model test was skipped. The build and process tests
needed local worker and engine sockets, which the initial restricted run
could not bind. The [compiled adapter run](checks/default-latency.json)
passes all 24 conditions at the 2,000 ms default, with 257–273 ms parent
wall time for synthetic lexical retrieval.

The published `5ef161a` matrix passes clean installation, typechecking,
website lint and tests on macOS 15 and Windows. Windows startup-script
syntax also passes. The [job record](checks/ci-5ef161a.json) covers the
trigger and event evaluator revisions. CI for the coordination changes
remains open.

The package manifests and lockfile match `5ef161a`. The
[registry refresh](checks/parser-registry.json) still finds the checked
TypeScript ESLint parser versions and minimatch releases. The
[November 27 trigger records](../../2026-11-27/trigger-followup/README.md)
remain the latest audit evidence.

```sh
npm run build --workspace=@othie/engine
run_dir=$(mktemp -d)
for corpus in qualified-bindings scope-transfer scope-reference scope-contrast scope-request scope-subject scope-position scope-action scope-predicate scope-trigger scope-event scope-coordination; do
  status=0
  node packages/engine/dist/src/evaluation/query-scope.js --corpus "$corpus" \
    --candidate scope-coordination --out "$run_dir/$corpus" --repeats 2 || status=$?
  if [ "$status" -gt 1 ] || [ ! -f "$run_dir/$corpus/summary.json" ]; then
    exit 1
  fi
done
node packages/engine/evaluation/records/2026-11-29/coordination-followup/verify-evidence.mjs "$run_dir"
```

The CLI exits 1 when a frozen baseline fails a gate. The verifier checks
the completed candidate reports separately.
