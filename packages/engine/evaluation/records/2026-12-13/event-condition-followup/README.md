# Policy event condition evaluation

Recorded December 13–14, 2026 on macOS with Node.js 24.18.0. Commit `90f2593`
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

## ShARC fallback comparison

The probe compares fixed lexical rules on 207 dev and 753 test question/snippet
pairs with empty scenario and history. The frequency rule uses 68 distinct dev
snippets that do not occur verbatim in test. It uses no relevance labels. The
two splits share zero exact question/snippet pairs. The structured event condition
matcher runs on zero pairs, and its admission decisions reproduce the original
lexical overlap on both splits. A mixed question has at least one relevant and
one irrelevant snippet in the split. It passes only when every paired snippet
is classified correctly. [ShARC data](https://sharc-data.github.io/data.html) ·
[Published study](https://aclanthology.org/D18-1233/)

| Fallback rule | Dev recall | Dev no-ops | Test recall | Test no-ops | Test mixed questions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Any exact term | 69/69 | 118/138 | 238/251 | 418/502 | 60/86 |
| Two exact terms | 56/69 | 134/138 | 201/251 | 492/502 | 67/86 |
| Any singular-normalized term | 69/69 | 116/138 | 240/251 | 405/502 | 56/86 |
| Two singular-normalized terms or one present in at most 5% of dev-only snippets | 63/69 | 133/138 | 218/251 | 473/502 | 65/86 |

Two exact terms reject 74 of the 84 overlapping irrelevant test snippets but
lose 37 relevant snippets. The frequency rule rejects 58 of those 84, admits
three new irrelevant snippets, and loses 21 previously admitted relevant
snippets while recovering one. Singular normalization recovers two relevant
snippets and admits 13 new irrelevant snippets. Every variant trades recall
against rejection, so fallback acceptance remains open. [Run record](checks/sharc-fallback.json)

## Parser compatibility

The installed TypeScript ESLint parser 8.70.0 and minimatch 10.2.6 pass all
30 project-service filename admission controls. Minimatch 11.0.13 scores
28/30 with the installed parser, parser 8.75.0, and canary 8.75.1-alpha.19.
All three substitutions reverse both astral filename decisions. The newer
parsers use TypeScript 6.0.3 in the isolated runs. The workspace keeps the
existing parser and matcher.
[Installed parser](checks/parser-baseline.json) · [Isolated matcher](checks/parser-minimatch.json) ·
[Stable parser](checks/parser-stable.json) · [Canary parser](checks/parser-canary.json)

## Desktop verification

Published GitHub Actions for `5886422` passes clean install, typecheck, lint,
and tests on macOS 15 and Windows. Windows startup syntax also passes. The
initial macOS job was cancelled before checkout because a hosted ARM64 runner
could not be acquired. A targeted macOS retry passes on the same commit.
[Successful retry](https://github.com/TilesOS/othie-ai/actions/runs/49324962669/attempts/2) · [Attempt records](checks/ci-5886422.json)

The compiled hook baseline passes all 24 delivery and 2,000 ms deadline
checks over three repeats with 269–389 ms parent process wall time. Native-host
latency acceptance remains open.
[Compiled adapter results](checks/default-latency.json)

## Production dependency verification

The prior lockfile's production audit reports a critical entry for
`cross-spawn` and a high entry for `tar`. The lockfile moves `cross-spawn`
to 7.1.2. LanceDB 0.42.1 brings in ONNX Runtime 1.30.0, whose installer uses
`adm-zip`, and the new lockfile drops `tar`. A trial substitution of `tar`
8.1.8 failed the valid archive probe with ONNX Runtime 1.19.2's streaming API.
[Cross-spawn advisory](https://github.com/advisories/GHSA-w3gc-668g-rf8f) ·
[Tar advisory](https://github.com/advisories/GHSA-25mm-r35j-6hgm)

The clean install passes, and a macOS probe retrieves both old and new
full-text and vector rows after opening an index created with LanceDB 0.38.0.
The production audit reports zero findings. The full audit reports seven
moderate development entries on the TypeScript ESLint chain.
[Storage probe results](checks/lance-upgrade.json) · [Audit results](checks/dependency-audit.json)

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

```sh
sharc_dir=$(mktemp -d)
curl -fsSL https://sharc-data.github.io/data/sharc1-official.zip -o "$sharc_dir/sharc.zip"
for split in dev test; do
  unzip -p "$sharc_dir/sharc.zip" "sharc1-official/json/sharc_$split.json" > "$sharc_dir/sharc_$split.json"
done
node packages/engine/evaluation/records/2026-12-13/event-condition-followup/probe-sharc-fallback.mjs \
  "$sharc_dir/sharc_dev.json" "$sharc_dir/sharc_test.json"
```

```sh
record=packages/engine/evaluation/records/2026-12-13/event-condition-followup
for parser in 8.75.0 8.75.1-alpha.19; do
  parser_dir=$(mktemp -d)
  npm install --prefix "$parser_dir" --ignore-scripts --no-audit --no-fund --save-exact \
    minimatch@11.0.13 "@typescript-eslint/parser@$parser" typescript@6.0.3
  node "$record/../../2026-12-01/composition-followup/probe-parser-canary.mjs" "$parser_dir"
done
node "$record/../../2026-11-06/parser-glob-followup/probe-parser.mjs" baseline
node "$record/../../2026-11-06/parser-glob-followup/probe-parser.mjs" candidate "$parser_dir"
```

The stable, canary, and isolated matcher commands exit 1 for the two mismatches.

Run `probe-lance-upgrade.mjs seed` from a built checkout with LanceDB 0.38.0
and a fresh temporary directory. Run the same probe with `reopen` and that
directory after installing 0.42.1. The archive probe `probe-onnx-tar.mjs`
records behavior on the corresponding older ONNX Runtime installation.
