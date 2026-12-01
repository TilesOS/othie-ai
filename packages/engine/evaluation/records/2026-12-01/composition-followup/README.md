# Policy composition evaluation

Recorded December 1, 2026 on macOS with Node.js 24.18.0. Commit
`f1c2a71` freezes 22 synthetic documents and 26 prompts, including all
12 November 29 admission probes. Commit `c27bec1` adds the evaluation-only
`request-composition` arm. It grounds unfamiliar conjuncts in a verb and
object from both the request and the source, identifies distinct passive
subjects with modifiers, and recognizes bare temporal alternatives, fronted
“either,” locative event antecedents, and nominal events with explicit objects.

| New corpus checks per export mode, two repeats | Request-coordination | Request-composition |
| --- | ---: | ---: |
| Complete positive recall | 16/34 | 34/34 |
| Exact positive evidence | 16/34 | 34/34 |
| No-ops | 18/18 | 18/18 |

The candidate passes 1,400/1,400 exact-evidence checks across 13 corpora and
all nine matched pairs. It also passes the 12 prior probes in their original
document set. Pre-packing and exported source membership agree in both export
modes. Citations and the 500-token cap pass throughout. All report digests for
the 12 earlier corpora reproduce after excluding component wall time.

The candidate passes 6/13 later admission probes, up from 2/13 for
`request-coordination`. A passive adjective is still misread as an action
when it resembles the requested verb. Other failures involve postnominal
event objects, shared markers across coordinated events with their own
objects or different nominal forms, a shared-marker conjunction, and a
trailing prerequisite on both branches of an alternative. The same author
prepared the frozen controls, candidate, and later probes. Production
adoption and native-host latency acceptance remain open.

The [run record](run.json) contains the scores, digests and later outcomes.
The [verbatim evidence](composition-evidence.jsonl) contains both export modes
for each new prompt. The [verifier](verify-evidence.mjs) recomputes evidence
checks and admission and compares archived report digests.

## Workspace and desktop checks

Build, workspace typechecks, website lint, and 348 deterministic tests pass.
One opt-in real-model test was skipped. The [compiled adapter baseline](checks/default-latency.json)
passes all 24 conditions at the 2,000 ms default, with 258–307 ms parent
wall time on synthetic lexical retrieval. Published desktop CI still covers
`5ef161a`. The run lookup finds no published run for the coordination
revision. [CI status](checks/ci-status.json)

## Parser compatibility

Minimatch 11.0.10 is available, and 10.2.6 remains the latest 10.x version.
The installed parser passes 30/30 admission controls with 10.2.6. Substituting
minimatch 11.0.10 in the installed parser and running the parser canary
8.74.1-alpha.7 with minimatch 11.0.10 each pass 28/30. Both reproduce the
known astral filename admission reversals. The repository lockfile and
manifests match `5ef161a`. The November 27 audit remains the latest audit
evidence. [Registry](checks/parser-registry.json) · [Installed parser](checks/parser-baseline.json) ·
[Isolated minimatch substitution](checks/parser-11.0.10.json) · [Canary](checks/parser-canary-11.0.10.json)

## Replay

```sh
npm run build --workspace=@othie/engine
run_dir=$(mktemp -d)
for corpus in qualified-bindings scope-transfer scope-reference scope-contrast scope-request scope-subject scope-position scope-action scope-predicate scope-trigger scope-event scope-coordination scope-composition; do
  rc=0
  node packages/engine/dist/src/evaluation/query-scope.js --corpus "$corpus" \
    --candidate scope-composition --out "$run_dir/$corpus" --repeats 2 || rc=$?
  if [ "$rc" -gt 1 ] || [ ! -f "$run_dir/$corpus/summary.json" ]; then
    exit 1
  fi
done
node packages/engine/evaluation/records/2026-12-01/composition-followup/verify-evidence.mjs "$run_dir"
```

The CLI exits 1 when a frozen baseline fails a gate. The verifier scores
the completed candidate reports separately.

```sh
parser_dir=$(mktemp -d)
npm install --prefix "$parser_dir" --ignore-scripts --no-audit --no-fund --save-exact \
  minimatch@11.0.10 @typescript-eslint/parser@8.74.1-alpha.7 typescript@6.0.3
node packages/engine/evaluation/records/2026-11-06/parser-glob-followup/probe-parser.mjs baseline
node packages/engine/evaluation/records/2026-11-06/parser-glob-followup/probe-parser.mjs candidate "$parser_dir"
node packages/engine/evaluation/records/2026-12-01/composition-followup/probe-parser-canary.mjs "$parser_dir"
```

Both candidate parser checks exit 1 for the two mismatches.
