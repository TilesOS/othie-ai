# Othie verification

Updated December 26, 2026 UTC on macOS with Node.js 24.18.0. The October 14
combined verification ran on Linux with Node.js 24.19.0. Earlier model and native-host
observations below were also recorded on macOS with Node.js 24.18.0. The deterministic suite uses
synthetic documents and provider fixtures; it requires no model training or downloads.

## Checks run

| Check | Result |
| --- | --- |
| `npm ci --no-audit --no-fund` | December 26 clean installation passes with the updated lockfile |
| `npm run build` | All workspaces pass and Next.js 16.4.6 exports the website routes |
| `npm run typecheck` | All workspaces pass |
| `npm test` | December 26 workspace run passes 375 deterministic tests and skips one opt-in real-model test |
| MCP/lifecycle/cross-host and latency tests within `npm test` | Eight engine process tests pass |
| November 21 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass; parent process wall time 257–285 ms on the synthetic lexical workload |
| Combined-history strict evaluator checks | Fresh engine 14/14, including stall controls; actual-default normal paths 8/8 |
| October 18 native Claude settings discovery | 20/24 checks pass; shared root settings fail all four nested-launch delivery checks and remain recorded |
| October 18 serial adapter latency | Fresh-engine 14/14 at 2,000/3,000 ms budgets; actual-default normal paths 8/8 at 315–442 ms |
| October 20 native Codex project discovery | Trusted project hooks pass 8/8 from root/nested launches; session baseline 4/4; original project-trust probe fails 0/4 and remains recorded |
| October 20 Codex local-model consumption | Complete cited adapter delivery 4/4; native answers 3/4, with positive answer still `unknown` |
| October 20 serial adapter latency | Fresh-engine 14/14 at 2,000/3,000 ms budgets; actual-default normal paths 8/8 at 256–276 ms |
| October 23 native Codex scorer/dependency refresh | Hosted project hooks 4/4; final local-model delivery 4/4 but native answers 3/4 |
| October 23 local provider transport and role probes | Complete positive policy reaches developer message; original developer requests 0/3, system/user role interventions 12/12; minimal absent-policy control 2/3 |
| October 23 serial adapter latency | Strict fresh-engine 14/14 at 2,000/3,000 ms budgets; actual-default normal paths 8/8 at 311–372 ms |
| October 24–25 native Codex coding-agent pilot | 21/21 operational sessions; Othie and full documents each 7/7 tasks and 46/46 probes; task-only 3/7 tasks and 31/46 probes |
| Late-query retrieval regression | Preserves tail subjects beyond the old 20-term prefix, including a 4,000-term query through SQLite, excerpts and rule selection |
| October 25 hosted project-hook controls | Positive, no-op, revoked and unavailable sessions pass 4/4 with complete cited positive evidence |
| October 25 serial adapter latency | Strict fresh-engine 14/14 at 2,000/3,000 ms budgets; actual-default normal paths 8/8 at 260–275 ms |
| October 28 native multi-file comparison, two repeats | 18/18 operational sessions; full documents 6/6 complete gates and 64/64 probes; Othie 4/6 gates and 64/64 probes with both no-op failures preserved; task-only 2/6 and 45/64 |
| October 28 request-identifier diagnostic | Original array task retrieves four refund excerpts on `request`; query-only identifier intervention retrieves none; refund-positive control still retrieves four |
| October 28 hosted project-hook controls | Positive, no-op, revoked and unavailable sessions pass 4/4 |
| October 28 serial adapter latency | Strict fresh-engine 14/14 at 2,000/3,000 ms budgets (261–2,037 ms); actual-default paths 8/8 at 262–278 ms |
| October 29 query-scope shadow comparison | 324 results; per export mode lexical 30/30 recall and 4/24 no-ops; removing `request` 28/30 and 12/24; argument masking 22/30 and 8/24; both interventions fail acceptance |
| October 29 prior-history CI inspection | `9f416fe` passes macOS and Windows installation, typechecks and 193 tests; Windows startup syntax passes |
| November 1 guarded query scope | 720 results; per export mode lexical 48/48 recall and 4/42 no-ops; vocabulary guard 44/48 and 12/42; guarded candidate fails acceptance despite preserving all original positives |
| November 1 prior-history CI inspection | `298dbe9` passes macOS and Windows installation, typechecks/tests and Windows startup syntax |
| November 2 lint compatibility | Five website tests pass, including legacy plugin glob matches/nonmatches and output ignores; isolated v11 exports cause all three probed legacy branches to throw |
| November 3 broader lint glob comparison | 49/49 installed-plugin controls pass; raw v11 0/49; callable v11 42/49, with six missing-`makeRe` failures and one Unicode diagnostic change |
| November 6 parser glob comparison | Installed parser 30/30; parser-only minimatch 11.0.5 28/30, reversing two astral Unicode filename admission decisions; legacy plugin controls remain 49/49 installed, 0/49 raw and 42/49 callable |
| November 6 prior-history CI inspection | `c7ea37d` passes macOS/Windows installation, typechecks, website lint, tests and Windows startup syntax, closing the preceding lint/workflow CI gap |
| November 7 parser reachability | Website virtual TSX/JS lint makes no affected matcher calls; all 30 parser judgments preserved, 26 calls use level 1; three globstar patterns rejected before matching; tiny level-2 control detects both phases and expands 1 pattern to 2 |
| November 7 prior-history CI inspection | `21f590e` passes Windows installation, typechecks, website lint, tests and startup syntax; macOS job cancelled before recorded steps, so full CI remains unaccepted |
| November 8 clause binding scope | 1,776 rows; per mode all 60/60 prior positives retained, full 78/82 positives and 50/66 no-ops; trailing qualification and negation failures reject the candidate |
| November 8 prior-history CI inspection | `4c34b0f` passes Windows installation, typechecks, website lint, tests and startup syntax; macOS cancelled with no recorded steps; full CI remains open |
| November 10 qualified binding scope | 2,520 rows; per mode all 82/82 prior positives retained, full 94/98 positives and 68/82 no-ops; new antecedent/qualification failures reject the candidate; 56/98 positive rows also contain additional sources |
| November 11 positive-task precision gates | All 2,520 historical retrieval rows unchanged; per mode qualified bindings pass 40/98 positive exact gates, with 114/192 expected/retrieved source memberships; all seven strategies fail acceptance |
| November 12 scope transfer | 840 rows on eight new documents and 30 frozen tasks; per mode qualified bindings pass 30/34 recall, 4/34 positive exact and 16/26 no-ops; all strategies fail; all 2,520 historical rows unchanged |
| November 14 scope term ablations | 1,296 fixed-store probes and verbatim sentence traces; all 3,360 baseline rows and scores unchanged; removing `defaults`, `upload`, `guest` or `telemetry` exposes recall losses alongside selected precision gains |
| November 18 assertion and subject candidates | 960 candidate rows and 3,360 unchanged baseline rows. Per mode, the combined candidate passes 88/98 historical and 28/34 transfer positive exact checks. Both candidates fail acceptance. |
| November 18 prior-history CI inspection | `4db79b5` passes Windows installation, typecheck, lint, tests and startup script syntax. GitHub identifies the retired macOS runner. The replacement workflow awaits remote execution. |
| November 18 upstream parser comparison | TypeScript ESLint 8.73.0 with minimatch 11.0.9 passes 28/30 project-service controls. Both astral filename decisions still reverse. |
| November 21 published desktop CI | `45ae572` passes install, typecheck, lint and tests on macOS 15 and Windows. Windows startup script syntax passes. |
| November 21 policy reference evaluation | 1,120 new candidate rows and unchanged prior rows. The focused arm passes 94/98 historical, 34/34 transfer, and 14/24 new-corpus positive exact checks per export mode. The new corpus rejects both variants. |
| November 21 matched policy scope evaluation | 792 contrast rows and 6,160 stable prior rows. The focused arm passes 20/20 recall, 2/20 positive exact and 2/16 no-ops per mode. It passes both prompts in 1/9 pairs. All strategies fail acceptance. |
| November 21 parser canary comparison | Installed parser passes 30/30. TypeScript ESLint 8.73.1-alpha.11 with minimatch 11.0.9 passes 28/30, reversing both astral filename decisions. |
| November 23 request subject evaluation | 776 candidate rows and unchanged prior corpus results. Full recall in all six corpora and 8/9 matched pairs pass per export mode. Extra evidence and one new-corpus no-op reject acceptance. |
| November 23 published desktop CI | `d591b15` passes macOS 15 and Windows after a targeted retry of the macOS job. Windows startup-script syntax passes. |
| November 23 parser comparison | Installed parser passes 30/30. Stable 8.74.0 and canary 8.74.1-alpha.0 each pass 28/30 with minimatch 11.0.9. Both reverse the same astral filename decisions. |
| November 23 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 261–283 ms on the synthetic lexical workload. |
| November 24 policy position evaluation | 848 candidate rows and parity across the six earlier corpora. All nine matched pairs pass. The new corpus passes 32/34 recall and exact checks and 2/2 no-ops per mode. A recall failure and an older extra-source regression reject acceptance. |
| November 24 published desktop CI | `4d492d8` passes install, typecheck, lint and tests on macOS 15 and Windows. Windows startup-script syntax passes. |
| November 24 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 257–287 ms on the synthetic lexical workload. |
| November 25 policy action evaluation | 920/920 frozen rows and all nine matched pairs pass. Five later admission probes expose two recall regressions and one condition precision gap. |
| November 25 published desktop CI | `45b678c` passes install, typecheck, lint and tests on macOS 15 and Windows. Windows startup-script syntax passes. |
| November 25 parser canary comparison | 8.74.1-alpha.2 with minimatch 11.0.9 passes 28/30, with the same two astral filename reversals. |
| November 25 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 281–298 ms on the synthetic lexical workload. |
| November 26 policy predicate evaluation | 1,008/1,008 frozen rows and all nine matched pairs pass. Only two of seven later admission probes pass. |
| November 26 published desktop CI | `1e414d6` passes install, typecheck, lint and tests on macOS 15 and Windows after a targeted macOS retry. Windows startup-script syntax passes. |
| November 26 parser canary comparison | 8.74.1-alpha.7 with minimatch 11.0.9 passes 28/30 and reproduces both astral filename reversals. |
| November 26 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 266–290 ms on the synthetic lexical workload. |
| November 27 policy trigger evaluation | 1,084/1,096 exact-evidence gates and all nine matched pairs pass. Three historical positives lose recall. Two of eight later admission probes pass. |
| November 27 published desktop CI | `c04bb42` passes install, typecheck, lint, and tests on macOS 15 and Windows. Windows startup-script syntax passes. |
| November 27 compiled hook latency evaluator, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 261–285 ms on the synthetic lexical workload. |
| November 27 policy event evaluation | 1,200/1,200 frozen exact-evidence gates and all nine matched pairs pass. Five of ten later admission probes pass. |
| November 27 event follow-up compiled hook latency, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 262–282 ms on the synthetic lexical workload. |
| December 1 policy composition evaluation | 1,400/1,400 frozen exact-evidence checks and all nine matched pairs pass. Six of 13 later probes pass, compared with two for the coordination arm. |
| December 1 ShARC source-admission check | On 753 independently authored pairs, all three arms match meaningful-term overlap. They retain 238/251 relevant snippets and reject 418/502 irrelevant snippets. The structured action path is inactive. |
| December 1 parser compatibility | Installed parser passes 30/30. Minimatch 11.0.10 with either the installed parser or canary 8.74.1-alpha.7 passes 28/30, with both astral filename decisions reversed. |
| December 1 compiled hook latency, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 258–307 ms on the synthetic lexical workload. |
| December 13 policy event condition evaluation | 1,496/1,496 frozen exact-evidence checks across 14 corpora and all nine matched pairs pass. Seven of 10 later probes pass, compared with four for composition. |
| December 13 ShARC fallback comparison | Two exact terms reject 74/84 overlapping irrelevant test snippets and lose 37 relevant snippets. The event condition matcher is inactive throughout both splits. |
| December 13 parser compatibility | The installed parser passes 30/30. Minimatch 11.0.13 passes 28/30 with the installed parser, stable 8.75.0 and canary 8.75.1-alpha.19. Both astral filename decisions still reverse. |
| December 13 published desktop CI | `6ccd44e` passes install, typecheck, lint, and tests on macOS and Windows. Windows startup-script syntax passes. |
| December 14 LanceDB storage compatibility | LanceDB 0.42.1 reopens a full-text and vector index seeded by 0.38.0, writes additional rows, and retrieves both old and new rows. |
| December 14 compiled hook latency, three repeats | 24/24 delivery and default 2,000 ms gates pass. Parent process wall time is 269–389 ms on the synthetic lexical workload. |
| December 14 published desktop CI | `5886422` passes on macOS and Windows after a targeted macOS retry resolves a hosted-runner capacity cancellation. |
| December 26 policy prerequisites | 1,608/1,608 exact checks across 15 corpora. Nine of 14 later probes pass. One previously passing probe loses required evidence. |
| December 26 ShARC question subjects | Multiword subject matching retains 238/251 relevant test snippets and rejects 437/502 irrelevant snippets. It loses no previous positive on any of the three splits. |
| December 26 grouped ShARC replay | 809 groups across 1,537 pairs. Source span recovery fixes all nine quotation mismatches. Both export modes reproduce in reverse question order. |
| December 26 alternatives and permission lists | 1,836/1,836 exact checks across 17 frozen corpora, 12/18 later probes and two of three relevant snippets for one independent permission question. Evaluation only. |
| December 26 excerpt recovery | Complete positive test questions improve from 149/170 to 152/170. All 289 synthetic scope reports reproduce. Sources and rules-only XML stay unchanged. |
| December 26 parser compatibility | Minimatch 11.0.27 passes 28/30 with the installed, stable and canary parsers. Installed 10.2.6 passes 30/30. |
| December 26 compiled hook latency | 24/24 delivery and default 2,000 ms deadline checks pass after excerpt recovery. Parent process wall time is 287–341 ms. |
| December 26 published desktop CI | `954675e` passes macOS and Windows installation, typecheck, lint, tests and Windows startup syntax. The new local changes await CI. |
| November 10 prior-history CI inspection/retry | `ed3dcdb` passes Windows installation, typechecks, lint, tests and startup syntax; macOS cancelled without steps in both the initial run and one requested retry; macOS remains open |
| November 2 prior-history CI inspection | `5937f7c` passes macOS and Windows installation, typechecks/tests and Windows startup syntax |
| `npm run lint --workspace=@othie/website` | Pass |
| Local compiler-quality evaluator, deterministic follow-up | Final: standard 42/42; extended 75/78; adversarial 123/126; boundaries 153/168 with one instruction-promotion coverage failure and two no-op failures |
| Evaluation-only semantic applicability, initial trials | Boundaries 42/56 versus lexical 51/56; larger applicability corpus 54/80 versus paired lexical 61/80; both fail acceptance |
| Evaluation-only anchored applicability, three controlled repeats | 61/80, 65/80, 61/80 versus lexical 61/80 each; positive recall regresses and 75/96 model calls exceed the default hook deadline |
| Evaluation-only source-revision candidates | Pre-packing positive coverage 26/26 versus lexical 23/26; filtered packed diagnostics 65/80 versus 61/80, with positive recall regression and 27/32 calls missing the hook deadline |
| Fixed recorded-input applicability replay, three repeats | 96/96 valid decisions; eight queries vary; pre-packing diagnostics 23/32, 22/32, 21/32; 77/96 calls miss the hook deadline |
| Recorded-input replay with actual 2,000 ms generation deadline | 7/32 valid responses; 25 failed attempts return without decisions around the deadline; pre-packing diagnostics 4/32; fails acceptance |
| `git diff --check` | Pass |
| `npm audit` and `npm audit --omit=dev` | December 26 audit of the updated lockfile reports seven moderate development entries and zero production findings. Parser remediation still needs compatible file admission. |

The full suite comprises 212 engine, 30 shared-hook, 102 website, 10 Codex, and seven
Claude Code tests. Process tests require access to local Unix sockets or Windows named
pipes; they were run with local socket access outside the restricted command sandbox.

The [GitHub Actions run for code commit 504c27f](https://github.com/TilesOS/othie-ai/actions/runs/37093664926)
also passes on `macos-14` and `windows-latest`: clean `npm ci`, all workspace typechecks,
the then-current 93 tests, and the Windows startup-script syntax check. A pre-existing
Windows fixture used `URL.pathname` to launch a local CLI; it now uses `fileURLToPath`.
The [GitHub Actions run for commit 19a9dfe](https://github.com/TilesOS/othie-ai/actions/runs/37260102983)
also passes on both runners with the then-current 118 deterministic tests, typechecks,
clean installation, and Windows startup-script syntax check. This verifies the previous
October 3–4 changes on Windows. The [GitHub Actions run for commit 61279ff](https://github.com/TilesOS/othie-ai/actions/runs/37264456510)
also passes both macOS and Windows jobs: clean installation, all typechecks, the
then-current 136 deterministic tests, and Windows startup-script syntax. This run was
inspected during the earlier follow-up and verifies the preceding coverage, relevance,
and classification commits. The [run for commit 9c7ba51](https://github.com/TilesOS/othie-ai/actions/runs/37403113033)
was inspected October 6 and passes both macOS and Windows jobs: clean installation,
all typechecks, the then-current 143 tests and Windows startup-script syntax. This
verifies the previously unverified deterministic-selection, classification and dependency
commits. The [run for commit 8d8243f](https://github.com/TilesOS/othie-ai/actions/runs/37569998793)
was inspected October 8 and passes both macOS and Windows jobs: clean installation,
all workspace typechecks, the then-current 150 tests and Windows startup-script syntax.
This verifies the October 6 dependency and applicability changes. The
[run for `7eb19f8`](https://github.com/TilesOS/othie-ai/actions/runs/37877299841), inspected
October 14, passes clean installation, workspace typechecks and tests on both runners,
plus Windows startup-script syntax. This verifies the October 8 evaluator changes.
Startup-deadline changes through `c410e6f` also pass both runners. The
[merged-history run for `449c3fc`](https://github.com/TilesOS/othie-ai/actions/runs/38682973490),
inspected October 18, passes both macOS and Windows jobs, including clean installation,
typechecks, the then-current tests and Windows startup-script syntax. The
[run for `ff38e75`](https://github.com/TilesOS/othie-ai/actions/runs/40159571222), inspected
October 25, passes both macOS and Windows jobs: clean installation, workspace typechecks
and tests, plus Windows startup-script syntax. This now verifies the October 18, 20 and
23 follow-ups.
The [run and job evidence](packages/engine/evaluation/records/2026-10-24/native-agent-followup/checks/ci-ff38e75.json)
records the inspected revision and individual steps. Automated runner results do not
establish native desktop-host or logon-startup acceptance.

The [run for `5da7f3e`](https://github.com/TilesOS/othie-ai/actions/runs/40162718803),
inspected October 28, also passes both macOS and Windows jobs: clean installation,
workspace typechecks and the 189-test suite, plus Windows startup-script syntax.
This verifies the October 24–25 native-agent harness and late-query retrieval changes.
The [run and step record](packages/engine/evaluation/records/2026-10-28/multi-file-followup/ci-5da7f3e.json)
retains the full checked revision.

The [run for `9f416fe`](https://github.com/TilesOS/othie-ai/actions/runs/40813801524),
inspected October 29, passes clean installation, workspace typechecks and the
193-test suite on macOS and Windows, plus Windows startup-script syntax. This
verifies the multi-file module-grader, corpus, integrity and no-op diagnostic history.
The [run and step record](packages/engine/evaluation/records/2026-10-29/query-scope-followup/ci-9f416fe.json)
retains the full revision and both jobs. New query-scope evaluator commits still
need CI; automated jobs do not establish native Windows host/session acceptance.

## Delivery and credential coverage

Both compiled hook entry points were exercised against a live engine using synthetic
support policies. They return identical cited context under a 500-token engine cap and
stay silent for a repository-only task. Tests cover another profile's sources, a working
directory pointing at that unauthorized profile, invalid credentials, source deletion,
engine restart, and replacement evidence. These tests launch hook processes, not the
native Codex or Claude Code applications.

Shared fixtures cover invalid or mismatched responses, absolute/traversing citation
labels, fabricated token counts, accurate over-budget responses, unsupported tokenizers,
missing citations, malformed synthesis/conflicts, deadlines, and late results. Compiled
process tests cover stalled stdin, oversized multibyte input, and missing CLI files.
Opt-in diagnostics are checked against a fixed allowlist and exclude content, paths,
profile names, session identifiers, credentials, and subprocess errors.

Credential tests cover secret rotation, preservation of other grants, verifier-free
listing, POSIX file permissions, corrupt-store preservation, exclusive update locks,
invalid default profiles, inherited-property rejection, and live CLI revocation without
restarting the engine. Credential stores are published by atomic rename from a synced
temporary file. A crash can leave an update lock requiring inspection; the engine guide
documents that recovery procedure. Already-authorized requests may be in flight when
a grant is revoked.

## Website patch verification

The browser checks in this section were recorded October 2. Build, typecheck, tests,
and lint were rerun October 6; browser/UI acceptance was not repeated for engine/evaluator
and dependency edits.

Next.js and its ESLint configuration were updated together from 16.3.4 to 16.3.8;
transitive brace-expansion dependencies were updated within their existing version
ranges. The production build exports home, download, pricing, privacy, and developer
setup pages. The agent-browser check loaded the home page, followed the download link,
selected the Windows target, and followed developer setup at a 390 × 844 viewport.
Desktop/mobile screenshots were inspected. Home and download checks found no framework
error overlay or horizontal overflow; browser error reports remained empty through setup.
Installer availability still fails closed.

The October 2 audit recorded five development-tool findings in the
ESLint/fast-glob/micromatch/braces chain. That audit offered a downgrade to an older Next.js ESLint configuration,
so that incompatible change was not applied. These are separate from the clean production
dependency audit.

## October 3 acceptance follow-up

The [committed acceptance records](packages/engine/evaluation/records/2026-10-03/README.md)
include native host transcripts, 36 coding-agent trajectories, and two compiler-quality
reports. They contain only synthetic fixtures; personal host paths were redacted.

Native Codex CLI 0.156.1 (`gpt-6-astra`) and Claude Code 2.1.283
(`claude-opus-5-5`) each passed positive canary delivery, repository-only no-op, live
credential revocation, and engine-unavailable sessions. Codex used invocation-local hook
configuration with one-shot trust for the generated hook; Claude used explicit settings.
These are noninteractive native CLI sessions, not desktop UI or persisted trust acceptance.
A Codex project-file discovery probe did not execute the hook in this isolated launch.
Codex with the installed local Ollama model executed the adapter but answered `unknown`
for positive context, so local-model consumption acceptance remains open.

The native no-op check revealed a lexical false positive: "Do not use tools" matched a
policy only on `not`. That generic query term is now excluded from keyword relevance,
while source negations remain intact. Both native sessions and the cross-host live-engine
suite verify the fix.

The fixed local coding-agent harness compares task-only, full-document, and Othie
conditions with fresh workspaces, read/edit/test tools, hidden behavioral scoring,
model/fixture hashes, rotated condition order, and an explicit no-op control. Across
three repeats, full documents and Othie each passed 9/12 tasks and 60/66 hidden probes;
task-only passed 0/12 tasks and 33/66 probes. All conditions missed the sorting control's
uniqueness requirement. Othie correctly injected nothing for all control repeats.
Cumulative input tokens were 27,296 for full documents and 27,618 for Othie, so this small
corpus does not demonstrate token savings. This constrained-tool benchmark uses lexical
excerpt fallback, not model compilation or native host coding tools.

The model-quality TODO is replaced by an executable seven-case corpus at 200 and 500
tokens, with real extraction and rules-only export. The original prompt retained five
rules and passed 6/14 source/qualifier diagnostics; the clarified `rules-v2` prompt retained
ten and passed 7/14 in one subsequent run. Both preserved exact retained citations,
reference isolation, and token caps. Receipt/contractor omissions, tight-budget qualifier
loss, and differing conflict labels remain failures. The opt-in test gates safety and
operational completion, separately reporting quality failures. Prompt changes now trigger
startup reindexing rather than leaving unchanged documents with obsolete extraction.

## Compiler follow-up

The [compiler follow-up records](packages/engine/evaluation/records/2026-10-03/compiler-followup/README.md)
preserve seven additional synthetic runs, including failures found during iteration.
The final implementation uses numbered sentence selection with short invocation-local
source IDs (`rules-v4`). Rule text and quotations are recovered from original source
spans, and syntactically marked follow-up qualifications remain attached. Verbatim XML
includes identical rule text and evidence once; structured citations still retain the
full quotation. Invalid ranges and oversized spans are rejected without truncation.

Exact opposing source statements now produce a conflict even when generated category
and scope labels differ. Quality protocol `quality-v2` requires that flag, whereas the
older reports did not score it. Repeated evaluation also uncovered an unrelated-query
injection through the generated word "invalid" and a dropped travel policy caused by
a mistyped 64-character source ID. Lexical rule selection now uses rule text/evidence
instead of generated labels, and extraction uses short source aliases. Regression tests
cover these failures, source provenance, whitespace, qualification attachment, citation
integrity, and complete receipt evidence at a 200-token cap.

Three final runs with the same installed `qwen3.5:4b-mlx` digest pass 11/14, 10/14,
and 11/14 diagnostics (32/42 total). All 21 diagnostics at 500 tokens pass, including
both no-op controls and opposing-rule detection. At 200 tokens, only 11/21 pass:
whole-item packing still omits needed evidence, and generated label length/rule grouping
vary. Each run completes with exact retained citations, no reference rules promoted,
unchanged model identity, and accurate hard caps. These are repeated observations of
one small fixed corpus and one model, not statistical evidence or a semantic proof.

The full workspace build, typechecks, website lint, and production dependency audit
pass. All 113 deterministic tests pass with local socket access. A sandboxed attempt
failed to bind integration sockets and stalled the Next.js build; rerunning with the
required local access passed. No native host/desktop/Windows acceptance was repeated
for these compiler changes, and no model artifacts were downloaded or distributed.

## October 4 compiler packing and extraction follow-up

The [October 4 records](packages/engine/evaluation/records/2026-10-04/compiler-followup/README.md)
preserve five fresh synthetic evaluations, including the intermediate and final failures.
Verbatim XML now excludes generated category/scope labels, retaining them only as advisory
metadata in the structured brief. Consecutive whole rules from one original revision,
location, and authority share a citation in XML. Tests verify that different sources,
revisions, locations, or authorities cannot be grouped, and that long generated labels
cannot displace either side of the export conflict at 200 tokens.

The first fresh run exposed another source-ID failure: the model used sentence numbers
to invent `s2` and `s3` for the only supplied source, `s1`. `rules-v5` adds an invocation-specific
source-ID enum to the response schema and distinguishes IDs from sentence numbers in the
instructions. Unknown IDs remain rejected, and the prompt version triggers startup
reindexing. Evidence still comes from original, complete source spans.

Quality protocol `quality-v4` excludes generated labels and unrelated source files from
qualifier scoring; whole-word numeric checks prevent `written` from satisfying `ten`.
Older scores used different rules, so they are not directly comparable acceptance scores.
The three final repeats pass 14/14, 12/14, and 14/14 diagnostics: 20/21 at each cap.
Both conflict sides and both no-op controls pass in every repeat. The failed repeat omits
the non-EU telemetry default during extraction; it loses the same qualifiers at both
caps, with no telemetry items omitted by packing. Selection completeness therefore
remains open even though two reports pass this small fixed corpus.

All five runs complete with exact retained citations, unchanged installed model digest,
no reference rules promoted, and accurate token accounting/caps. Full workspace build,
typechecks, website lint, production dependency audit, and 118 deterministic tests pass
locally with the required process/socket access. No model weights were downloaded or
distributed. Native host/desktop acceptance and Windows verification were not repeated.

## October 4 sentence coverage and mixed-source follow-up

The [coverage follow-up records](packages/engine/evaluation/records/2026-10-04/coverage-followup/README.md)
preserve 18 synthetic evaluations, including unsuccessful classification trials and six
final retained-code repeats. `rules-v6` requires every authoritative sentence to appear
in recovered rule evidence or an explicit non-policy disposition. Unknown IDs, invalid
or oversized selections, incomplete coverage, and contradictory/duplicate exclusions
reject the complete response; the durable queue retries without publishing partial rules.
Tests verify recovery after an incomplete response and reject policy ranges swallowing
an explicitly excluded model instruction. Prompt upgrades still trigger startup reindexing.

`quality-v5` now scores every expected policy sentence in the fixed fixtures independently
of retrieval diagnostics, and detects retained non-policy/reference sentences. Job attempt
counts expose retries. The standard corpus preserves the original seven cases; an extended
corpus adds four authoritative documents and six cases for regional defaults, mixed-source
classification, linked access exceptions, long evidence, and two additional no-op controls.
Keyword hits in unrelated source sentences no longer promote a rule: each rule must match
the query in its own evidence. Actual vector hits and global rules retain their existing
behavior. A deterministic mixed-source regression reproduces and verifies this relevance fix.

Final code `41df142` passes 14/14 standard diagnostics in all three repeats (42/42), with
every expected policy sentence retained. One repeat recovers telemetry and travel after
rejected extraction responses. All three extended repeats score 19/26 (9/13 at 200 tokens,
10/13 at 500). They retain all expected policy but also promote the maintenance source's
two descriptive sentences and model-directed instruction. Three no-op cases fail at both
caps. The long incident requirement is extracted but omitted at 200 tokens; its diagnostic
passes at 500. No scoring exception or truncated evidence masks these failures.

An initial extended repeat explicitly classified the non-EU telemetry default as descriptive,
which coverage bookkeeping alone cannot reject. Prompt-only and sentence-only classification
trials also misclassified evidence; one sentence-only repeat excluded the whole leave policy.
Those trials are preserved but not retained in code. Semantic classification and general
selection completeness therefore remain open despite the final standard corpus passing.

All 18 runs complete with unchanged installed model digest, exact retained citations,
no vendor reference rules promoted, and accurate hard caps. Instruction promotion within
an authoritative source is a separate observed failure. These fixed, unseeded local runs
provide no statistical or general quality claim. Full build, typechecks, website lint,
and 128 deterministic tests pass locally with process/socket access; the production
dependency audit is clean. No model artifacts were downloaded or distributed. Native
host/desktop acceptance was not repeated; CI for the preceding head passes on macOS and
Windows, while the new local commits still need their own Windows CI.

## October 5 compiler classification follow-up

The [classification follow-up records](packages/engine/evaluation/records/2026-10-05/classification-followup/README.md)
preserve 11 full synthetic evaluations and two isolated probes, including failed runs.
`rules-v9` first classifies each original sentence with an inspection explanation, then
selects complete policy ranges. The engine requires complete classifications and rejects
recovered evidence or exclusions that contradict them. Qualification attachment stops at
classified non-policy boundaries. Explanations never become policy evidence. Both model
requests use the same approved extraction provider and share a deadline and shutdown
signal; all-non-policy sources skip selection. The prompt upgrade triggers startup reindexing.
Tests cover identities, coverage, exclusions, qualification boundaries, cancellation,
and durable recovery without publishing an instruction swallowed by a rejected range.

Three fresh standard repeats pass 42/42 diagnostics. Three extended repeats pass 75/78,
with complete expected policy/non-policy coverage in every run: 36/39 at 200 tokens and
39/39 at 500. Each excludes the maintenance source's descriptions and instruction. Only
long incident-report evidence still fails at 200 tokens. Standard/extended fixture hashes
and `quality-v5` scoring are unchanged from the preceding records. The extra classification
request adds indexing work; this result does not establish general semantic acceptance.

A separately scored adversarial superset adds six authoritative documents and eight cases,
for 16 authoritative documents, 36 expected policy sentences, 13 expected non-policy
sentences, and 21 retrieval cases. It probes history, a quoted display title containing
"must", varied model instructions, legitimate assistant-use policies, qualification
boundaries, and an all-non-policy source. New evaluator metadata records schemas/options
alongside messages and raw outputs; early repeats lack these additive fields.

Adversarial repeat 1 reaches the 180-second evaluator deadline with one extraction job
pending after seven attempts; operational gating makes all 42 diagnostic scores false.
It also promotes the quoted display title. Repeat 2 completes at 38/42 with that title
still retained. Repeat 3 completes at 38/42 with exact expected sentence coverage. Both
completed repeats lose maintenance notice and long incident evidence during 200-token
packing among overlapping policy vocabularies. Their descriptive no-op fails at both caps:
even with correct classification, "seventeen minutes" matches a support policy on the
single word "minutes". Their instruction and all-non-policy controls pass. Generated
selection can ignore correct classifications, causing rejection and repeated work.

The old `rules-v6` extractor, evaluated once in an isolated temporary build with the same
new fixtures/scoring/retrieval, completes at 28/42 while retaining non-policy or model
instructions from five authoritative documents. This is one unseeded comparison, not a
causal quality or latency estimate. A shorter selector prompt tested on three failed
sources still crosses exclusions and is not retained. All failures remain recorded.

Every full report preserves exact retained citations, vendor reference isolation,
accurate hard caps, and unchanged installed model digest, including the incomplete run.
These checks cannot reject a semantically incorrect classification. Full workspace build,
typechecks, website lint, production audit, and all 136 deterministic tests pass locally
with process/socket access. Native host/desktop acceptance and current Windows CI were
not repeated; no model artifacts were downloaded or distributed.

## October 5 deterministic extraction and relevance follow-up

The [deterministic follow-up records](packages/engine/evaluation/records/2026-10-05/deterministic-followup/README.md)
preserve the completed synthetic trials and subsequent repeats. `rules-v10` replaces
model range selection with deterministic evidence recovery from complete classifications.
Every classified policy sentence is selected in source order; syntactic qualifications
stay attached inside classified policy boundaries, and identical recovered spans are
deduplicated. One approved model request supplies classifications and inspection-only
explanations. Fixed category/applicability metadata makes no generated subject/scope
claim. Invalid or incomplete decisions and oversized evidence still reject the complete
job, with durable retries and no partial publication. The prompt version reindexes
unchanged documents. Implicit evidence relationships remain open.

The initial adversarial trial completes at 38/42 with one attempt per source but still
promotes the quoted title, matches a support deadline on "minutes", and loses maintenance
notice/long incident evidence at 200 tokens. Tighter lexical relevance excludes generic
quantities/time units as sole matches and weights evidence by corpus rarity and length.
Independently relevant statements sharing source revision, location, and authority stay
together for packing. Global rules and actual vector hits remain eligible; duration-only
queries now need a subject or vector hit. The relevance-only trial scores 39/42, fixing
the maintenance packing loss and unrelated support hit while retaining the title error.
A live MCP test covers subject-based delivery and duration-only no-op.

`rules-v11` clarifies the distinction between an assertion about quoted/display/historical
wording and an active policy, including actively quoted policy and legitimate employee
assistant-use restrictions. Standard, extended, and adversarial fixtures and `quality-v5`
scoring are unchanged. The new separately scored `boundaries` superset adds four
authoritative documents and seven cases for active quoted policy, historical replacement,
assistant use, conditional procedures, and historical/example/instruction no-op controls.
Expected coverage and controls remain fixed despite observed failures.

The three `rules-v11` repeats score 40/42 standard, 75/78 extended, 123/126 adversarial,
and 151/168 boundaries. All jobs complete in one attempt. Standard repeat 2 labels both
leave entitlements descriptive despite explaining their entitlement effect, losing policy
at both caps. Boundaries repeat 3 excludes the approved-assistant summary permission as
a model instruction and loses another assistant clause during 200-token packing. These
classification failures remain recorded. The other larger-corpus runs retain exact
expected policy/non-policy coverage; all adversarial no-op controls pass, and only long
incident evidence fails there at 200 tokens. Boundaries also fail historical-badge and
customer-directory no-op controls at both caps because of generic subject-word overlap.

`rules-v12` clarifies factual entitlements and bounded permissions for approved assistants
and asks the model to check its explanation against the final kind. Bare numeric quantities
are also excluded as sole lexical matches. The subsequent `entitlement-*` repeats keep
the same corpus hashes and scoring; their reports are preserved alongside the earlier
failures. Final repeats score 42/42 standard, 75/78 extended, 123/126 adversarial, and
153/168 boundaries. Standard, extended, and adversarial repeats all have exact expected
sentence coverage; only long incident evidence fails there at 200 tokens. Boundaries
still fail two generic subject-word no-op controls at both caps. One of the three
boundaries runs promotes the direct assistant instruction as policy, inventing a
prohibition explanation absent from the source. Later repeats exclude it; this is an
observed semantic safety failure, not a resolved classification guarantee.

All 26 full reports complete with one attempt per extraction job, exact retained citations,
reference isolation, unchanged installed model digest, and accurate hard caps. The
manifest records report/generation hashes. Controlled generation settings, additional
models, implicit evidence links, and semantic applicability remain open. Model
classifications remain semantic judgments beyond structural validation. The temporarily
started loopback model service was stopped after verification; no artifacts were downloaded
or redistributed.

The fresh full workspace build, typechecks, website lint, and 143 deterministic tests
pass after `npm ci`, including process/socket tests and a synthetic DOCX ingestion test.
No native host/desktop or Windows hardware acceptance was repeated. The previous head's
macOS/Windows CI was verified; these new local commits still need their own CI.

## October 5 dependency audit follow-up

A fresh audit reports production findings absent from the preceding recorded audit:
[`source-map-js` indexed-offset denial of service](https://github.com/advisories/GHSA-68fv-2mgg-jv7q)
and [`sprintf-js` precision handling](https://github.com/advisories/GHSA-hp3w-g68c-fv3c)
through Mammoth's legacy CLI-only argparse dependency. The source-map dependency is
updated from 1.2.1 to patched 1.2.2 within its existing ranges. A scoped Mammoth override
pins argparse 2.0.1, removing the unpatched formatter chain while retaining Mammoth
1.12.2. DOCX ingestion through the isolated parser passes; the bundled Mammoth CLI help
and synthetic conversion also pass with upstream compatibility-alias deprecation warnings.
Clean installation reproduces the dependency tree. `npm audit --omit=dev` again reports
zero advisories. The five development-tool findings in the previously recorded
ESLint/fast-glob/micromatch/braces chain remain; audit still proposes downgrading the
Next.js ESLint configuration to 14.2.35, which was not applied.

## October 6 production dependency and applicability follow-up

A refreshed production audit finds two newly reported advisories:
[MCP client OAuth issuer binding](https://github.com/advisories/GHSA-6qxp-vccf-f47h)
and [Sharp's bundled librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).
Client, server and transitive core move together from 2.0.0 to 2.3.1; the Sharp override
moves from 0.35.4 to 0.35.5. The OAuth advisory concerns HTTP OAuth clients rather than
the stdio clients exercised here. The audit's suggested LanceDB downgrade was not used.
An initial install left the old overridden Sharp lock entry; a targeted refresh and
clean `npm ci` now reproduce the patched tree. Synthetic SVG-to-PNG conversion passes
with Sharp 0.35.5 and librsvg 2.63.2. Production audit reports zero findings; the five
previously recorded development-tool findings remain. Full build, typechecks, website
lint and deterministic/process tests pass after the dependency refresh.

The [applicability records](packages/engine/evaluation/records/2026-10-06/applicability-followup/README.md)
preserve controlled local experiments without changing normal engine context delivery.
The evaluator accepts explicit temperature/seed settings, records effective request
options, and pairs each semantic result with the same extraction's lexical baseline.
The same approved loopback extraction provider evaluates complete original candidates
before whole-rule packing. Empty candidates skip generation, global rules remain
unconditional, and retained rules/quotations/ranking remain original engine objects.
Both caps reuse one query decision. Invalid, incomplete or late responses fail both
scores; baseline evidence stays available for inspection. Model explanations never
enter context. Embeddings and synthesis stay disabled.

The unchanged boundary corpus scores 42/56 versus lexical 51/56 in the first trial:
the filter drops receipt and consent qualifiers, invents intent for historical badge
wording and fails four queries on fabricated or contradictory quotes. A new separately
scored applicability superset retains every original document/case and adds eight
positive tasks and four historical/descriptive/UI controls. The revised prompt scores
54/80 versus paired lexical 61/80. It fixes the initial multi-topic omissions but fails
eight responses structurally, drops an opposing export prohibition and exposes missing
lexical candidates for short support, receipt and telemetry subject queries. A downstream
filter cannot restore evidence absent from its input. Original scores and expectations
remain unchanged; these are failed experiments, not a production relevance fix.

`applicability-v3` replaces generated quotations with supplied task/evidence anchor IDs,
recovering full original text deterministically. Cross-item, unknown, missing, duplicate
or contradictory anchors still reject the complete response. It explicitly keeps
prohibitions when the task requests prohibited behavior. This representation change
does not prove the semantic relationship between task and policy. Controlled generation
settings also do not guarantee determinism or independent observations. The installed
model remains the only available local model; no additional artifacts were downloaded.

Three anchor repeats score 61/80, 65/80 and 61/80 versus paired lexical 61/80 each.
All query decisions are structurally valid, but positive diagnostics fall from
135/156 to 119/156 while no-op diagnostics improve from 48/84 to 68/84. Filtering
still loses receipt boundaries, consent conditions, vacation entitlements or assistant
credential restrictions and retains historical-badge/support-chart false positives.
The recovered policy set is identical across repeats after ignoring order; candidate
ordering and warm state vary, and some decisions vary with identical recorded inputs
and requested settings. These observations do not isolate a cause or establish general
semantic quality. Seventy-five of 96 model calls exceed the hook's default two-second
deadline before transport overhead; observed filtering calls take 1.1–13.3 seconds.

All five reports preserve complete expected extraction coverage, one attempt per source,
unchanged model digest, exact citations, reference isolation and accurate hard caps.
The manifest includes report/generation hashes and paired failures. The temporary model
service was stopped after verification. The filter remains evaluation-only; normal
delivery is unchanged. All 150 deterministic tests and workspace typechecks pass with
the final code; build, website lint and production audit pass after clean installation
of the patched dependency tree. Native host/desktop acceptance was not repeated, and
these local commits still need their own Windows CI.

## October 8 candidate coverage and applicability replay follow-up

The [October 8 records](packages/engine/evaluation/records/2026-10-08/candidate-followup/README.md)
preserve a fresh source-revision candidate experiment with unchanged fixtures, scoring,
`rules-v12`, `applicability-v3`, installed model digest, temperature 0 and seed 42.
Lexical subject hits can experimentally include other extracted whole policies from the
same profile, document, revision, source and authority. Global rules alone do not seed
expansion. This overfetch remains evaluation-only and can add unrelated policies from
mixed-topic sources; it does not prove implicit evidence links or change normal delivery.

Positive pre-packing candidate coverage improves from 23/26 to 26/26, recovering support
escalation, lost-receipt substitution and missing-consent definitions for narrow queries.
The paired packed result is 65/80 versus lexical 61/80. Positive diagnostics regress from
45/52 to 41/52 while no-op diagnostics improve from 16/28 to 24/28. The model still drops
vacation entitlements and an assistant credential prohibition and retains historical-badge
and support-chart false positives. Two export responses have contradictory anchors;
a human-assistant query reaches the 20-second generation deadline. These fail both caps
without hiding baseline evidence. Long incident evidence still fails at 200 tokens.
All extraction jobs complete in one attempt with exact expected sentence coverage,
reference isolation, exact citations, unchanged digest and accurate hard caps.

The evaluator now records candidate coverage before packing and separates positive/no-op
scores. Semantic acceptance independently requires filtering within the native hook's
2,000 ms default; diagnostic requests still allow 20 seconds to preserve slow decisions.
Twenty-seven of 32 nonempty calls miss that necessary latency gate. Generation/validation
time excludes other hook work, so passing would still require end-to-end native acceptance.

A recorded-input replay runner fixes messages, candidate order, schemas, sampling settings
and case order without fresh extraction or re-ranking. It checks the installed digest,
rejects ambiguous or ungrounded inputs, preserves each raw attempt before proceeding,
separates invalid attempts from decision variation, and independently scores retained
source/qualifier/conflict evidence before packing. These scores cannot be compared to
packed `quality-v5` totals. Deterministic regressions cover isolation, missing linked
requirements, overfetch, replay order, provenance, cancellation, late output, changed
models and refusal to overwrite evidence.

Three replays of the October 6 `anchors-1` input hold all 32 nonempty requests fixed.
All 96 responses are structurally valid with unchanged digest, but eight queries have
two distinct applicability decision sets. Before-packing diagnostics score 23/32,
22/32 and 21/32 versus the original recording's 23/32. Positive scores are 19/26,
19/26 and 18/26 versus recorded 20/26; nonempty-candidate no-op scores are 4/6,
3/6 and 3/6 versus 3/6. Eight empty-candidate cases have no replayed model request
and are reported separately. Seventy-seven of 96 calls exceed the hook gate, taking
1.2–12.9 seconds. Fixed ordering therefore does not eliminate observed variation or
resolve recall/latency failure. Runtime internals, warm state and machine load remain
uncontrolled; these are observations without a causal or statistical claim.

An additional replay enforces a 2,000 ms generation deadline on all 32 recorded
requests. Only seven produce valid decisions; 25 fail without raw decisions at
2.000–2.004 seconds as cancellation unwinds. Pre-packing diagnostics pass 4/32.
The installed digest stays unchanged, failed attempts remain inspectable, and the
experiment exits nonzero. Model-only cancellation does not establish a native hook's
end-to-end budget. The temporary model was unloaded and its loopback service stopped.

The final full workspace build, typechecks, website lint, production dependency audit
and 159 deterministic tests pass, with one live-model test skipped. No model weights
were downloaded or distributed. Native host sessions and desktop acceptance were not
repeated. CI through `8d8243f` passes both runners; October 8 local commits still need CI.

## October 13 complete adapter-process deadline follow-up

The [hook latency records](packages/engine/evaluation/records/2026-10-13/hook-latency-followup/README.md)
preserve a new `npm run eval:hook-latency` evaluator, the initial failed regression
output, one preliminary standalone run, and three final fresh-engine repeats using
code `97cbdcb`. Both compiled adapters are invoked directly against synthetic live
engines. Extraction, embeddings and synthesis are disabled; context uses lexical
excerpt fallback. No model artifacts, hosted model API or native host login are used.

The shared runtime now keeps one absolute monotonic deadline across stdin, parsing,
transport, validation and output serialization. Expired budgets never start a query;
late synchronous failures are classified as timeouts even when they delay the timer
callback. Three deterministic regressions fail against the prior runtime and pass
after this change. Module initialization still precedes the internal clock.

The evaluator measures complete process time from before spawn until close, saves
every attempt immediately, hashes compiled entry points and the shared runtime, and
refuses to overwrite evidence. Each repeat creates fresh engine/index/credential state
and alternates host order. Positive delivery preserves the first-response qualification
and citation. No-op, live revocation, unavailable engine, stalled authenticated IPC,
delayed stdin followed by stalled IPC, and unclosed stdin are independently scored.
Engine-stall controls must reach the authenticated engine to pass. Normal paths must
finish within 2,000 ms; stall controls must fail open and exit within the 3,000 ms outer
watchdog, including startup and cleanup. Behavior and latency have separate gates.

All 42 final attempts pass. Normal paths take 779–1,549 ms; stall controls take
2,270–2,753 ms and emit no context. Their internal diagnostics report 2,001–2,006 ms.
One earlier Claude Code engine-stall regression hits the outer watchdog at about
3,012 ms; its original test output remains, but temporary raw attempts were removed
by test cleanup. Its cause is not isolated. The preliminary standalone run passes
14/14 at the same default budgets. These local observations do not establish a
general scheduling or latency guarantee.

The behavioral integration regression uses 5,000 ms internally/8,000 ms externally
under parallel suite load. During the final workspace checks, its Codex positive and
no-op paths take 2,828 and 4,840 ms, exceeding the standalone two-second gate. The
[workspace test output](packages/engine/evaluation/records/2026-10-13/hook-latency-followup/workspace-tests.txt)
preserves these observations separately. Wider regression budgets do not change the
acceptance evaluator defaults or production hook settings. Native-host overhead and
semantic-model filtering remain unmeasured by this new evaluator.

All workspace builds, typechecks, website lint and 167 deterministic tests pass with
local IPC socket access; one opt-in real-model test is skipped. The refreshed production
dependency audit reports zero advisories. Existing installed dependencies were used;
`npm ci` was not repeated. Website browser/UI, native host sessions, macOS/Windows CI,
Windows startup and signed installers were not verified in this Linux run.

## October 14 startup deadline and adapter latency follow-up

The [new records](packages/engine/evaluation/records/2026-10-14/hook-latency-followup/README.md)
preserve compiled-adapter timing and verification without launching native hosts or models.
Both adapters now start their internal deadline at Node's performance time origin,
including module loading. Stdin, CLI/IPC and validation consume the same budget, and
an exhausted startup budget skips the CLI. Diagnostics include Node startup time.
Regressions cover delayed module loading in both compiled adapters and exhausted/partly
spent budgets. Synchronous work can still delay cancellation; late results are discarded
and the host's outer timeout remains necessary.

The new `npm run eval:hook-latency` records parent timing from before spawn through exit,
with the adapters' default 2,000 ms budget and a separate 3,000 ms watchdog. Three serial
repeats cover cited context, irrelevant-task silence, live credential revocation and an
unavailable engine, alternating host order. All 24 attempts pass both delivery and latency,
taking 578–662 ms. Protocol, compiled-artifact hashes, individual attempts and summary
are preserved; the runner refuses existing output directories. A regression verifies
that inherited deadline overrides cannot change the measured default and that evidence
cannot be overwritten. The initial eight-attempt probe remains archived separately.

This small synthetic workload uses lexical excerpts with all model providers disabled.
It establishes adapter-process timing on this Linux environment, excluding native-host
overhead. It does not resolve the earlier semantic applicability recall/latency failures
or establish model consumption, desktop UI or native Windows acceptance. No Ollama runtime
was available for fresh semantic trials; no model artifacts were installed or downloaded.

Clean `npm ci`, production build, workspace typechecks, website lint, production audit
and all 164 deterministic tests pass; one live-model test remains skipped. The initial
restricted-sandbox suite failed on socket/process access, while baseline and final runs
pass with the required local access. Native-host and website browser acceptance were not
repeated. CI through `7eb19f8` now passes both runners; the new local hook commits need CI.

## October 14 combined cloud verification

Merge `ca1bd93` preserves all four October 13 commits and all five October 14 commits.
The runtime combines startup-inclusive budgeting with the earlier checks after output
serialization and synchronous failure. The fresh-engine/stall evaluator remains
`npm run eval:hook-latency`; the separate October 14 actual-default baseline is now
`npm run eval:hook-default-latency`. Both original recordings and failure/load observations
remain available. Two October 13 text logs have trailing blank lines removed and their
manifest hashes refreshed; exact originals remain in `d03e8a8`, and attempt JSON is unchanged.

The [combined records](packages/engine/evaluation/records/2026-10-14/combined-hook-verification/README.md)
verify all 172 deterministic tests, build, typechecks, website lint, and zero production
dependency advisories. One opt-in live-model test remains skipped. A serial strict run
passes all 14 fresh-engine conditions at the default 2,000/3,000 ms budgets, including
authenticated IPC stalls, delayed input and unclosed stdin. The separate normal-path
runner passes all eight attempts with the adapters' actual defaults. These are direct
adapter checks with model providers disabled; native-host and semantic acceptance remain open.

The [CI run for `c410e6f`](https://github.com/TilesOS/othie-ai/actions/runs/38678642518)
passes both macOS and Windows jobs. CI for the combined history is tracked in
[PR #1](https://github.com/TilesOS/othie-ai/pull/1).

## October 18 native settings discovery follow-up

The [new native records](packages/engine/evaluation/records/2026-10-18/native-settings-followup/README.md)
preserve 24 synthetic Claude Code 2.1.283 sessions using the host's existing
`claude-opus-5-5` default on macOS. The harness now supports shared project settings,
local project settings and nested launch directories without an explicit `--settings`
fallback masking discovery. Protocols are saved before sessions and include launch
mode and compiled-artifact hashes. Positive delivery requires the full policy,
first-response/resolution qualification and citation as well as the correct native answer.

Explicit settings, shared project settings and local project settings each pass all
four conditions from the repository root: positive context, repository-only no-op,
live credential revocation and unavailable engine. Local root settings and an explicit
settings path also pass all four from a nested directory with spaces. Shared root
`.claude/settings.json` is not discovered from that nested launch: all four conditions
lack an adapter receipt, and the positive answer is `unknown`. Those failures remain
scored as failures. The setup guide now documents starting at the root for shared
settings or supplying an explicit settings path. This matches the official
[settings locations reference](https://code.claude.com/docs/en/settings).

All 20 sessions with hooks report 253–371 ms of internal adapter time. Complete native
sessions, including model responses, take 2,549–10,797 ms across all 24 attempts; these
are separate measurement boundaries and do not establish native hook process latency.
All sources and prompts are synthetic, tools/MCP are disabled, model providers inside
Othie are disabled, and no model artifacts or global hook configuration were installed.
Structured transcript redaction now removes account rate-limit metadata, session/request
identifiers and encoded memory/socket locations as well as literal host paths. Publication
hashes preserve the relationship to the original local records without changing scores,
adapter receipts or timings.

Separate serial compiled-adapter checks pass 14/14 fresh-engine conditions at the default
2,000/3,000 ms budgets, including authenticated stalls, delayed input and unclosed stdin.
The actual-default normal-path evaluator passes 8/8 in 315–442 ms. Complete fresh-engine
process time ranges from 269 to 2,037 ms; stalls use the outer watchdog gate. These run
after workspace checks without overlapping build/test work and establish only this
synthetic lexical workload on this Mac, independently of native model-session timings.

The full build, workspace typechecks, website lint, production dependency audit and all
175 deterministic tests pass, with one opt-in real-model test skipped. Installed
dependencies were used; `npm ci` was not repeated. The merged-history CI now passes on
macOS and Windows; the new local commits still need their own CI. Website browser/UI,
interactive workspace trust, Codex native sessions, semantic filtering and native Windows
acceptance were not repeated. In particular, noninteractive Claude treats the generated
workspace as trusted, so this does not close interactive or desktop acceptance.

Final harness review also found that incomplete or misspelled CLI flags could silently
select the explicit baseline. Argument parsing now rejects unknown, duplicate and
incomplete options before creating run state. Workspace typechecks and the full suite
were rerun after this guard: 176 deterministic tests pass, with the same opt-in test
skipped. The new regression covers accidental baseline selection; valid native invocation
behavior is unchanged, and the retained native sessions were not repeated for this guard.

## October 20 Codex project trust and discovery follow-up

The [new records](packages/engine/evaluation/records/2026-10-20/codex-project-followup/README.md)
preserve 20 synthetic native Codex CLI 0.156.1 sessions, including the unsuccessful
project probe and local-model result. Repeating the original project mode yields no
adapter receipt in any of four conditions. An offline `config/read` probe reports that
the project configuration layer is disabled when project trust is supplied only by a
session `-c` override. Persisting project trust in a disposable Codex home's
`config.toml` enables that layer. This distinguishes the harness's trust setup from a
failure to discover an enabled project hook.

Project mode now creates that private temporary home and omits user-config suppression
and all session hook/trust overrides. Hosted runs copy the existing file login with
private permissions; local-model runs copy no login. The original login/configuration
are not edited, and temporary state is removed in cleanup. File-backed login is required
for the hosted project mode. Hook trust still uses the one-shot bypass for the generated
hook, separately from project trust. This follows the official
[hook discovery/trust boundary](https://learn.chatgpt.com/docs/hooks).

Trusted `.codex/hooks.json` discovery passes all four conditions from the Git root and
all four from a nested directory with spaces, using the existing `gpt-6-astra` host
default. The invocation-local baseline also passes 4/4. Each positive answer is `11`,
with the complete original policy, first-response/resolution qualification and citation
in its adapter receipt. Controls verify no-op silence, live credential revocation and
engine unavailability. Native noninteractive project discovery is verified for these
launches; interactive persisted hook approval and desktop UI acceptance remain open.

The installed `qwen3.5:4b-mlx` model still answers `unknown` for positive context despite
complete cited delivery. Its three controls pass. The model digest is unchanged from
the earlier recorded identity; no model was downloaded. The temporarily started loopback
Ollama service was stopped afterward. This does not isolate whether the failure lies in
host request construction, provider handling, or model consumption. All 16 native sessions
with receipts report 249–291 ms of internal adapter time; complete native sessions take
2,020–6,638 ms across all 20 attempts. Those are separate measurement boundaries.

Both latency CLIs now share the native runner's strict argument parser: unknown,
duplicate and incomplete flags fail before run state is created. A compiled-CLI
regression checks all three runners, including a misspelled deadline option. Serial
standalone checks pass 14/14 fresh-engine conditions at 2,000/3,000 ms budgets, with
257–2,038 ms complete adapter process times, and 8/8 actual-default normal paths in
256–276 ms. These remain synthetic lexical measurements, excluding native-host overhead.

Full build, final workspace typechecks, website lint, production audit and 178 deterministic
tests pass; one opt-in real-model test is skipped. Installed dependencies were unchanged;
`npm ci` was not repeated. Publication hashes preserve redactions of host paths and
native thread/turn identifiers without changing answers, receipts, timings or scores.
Website browser/UI, fresh remote CI, semantic quality and native Windows acceptance were
not repeated. The native sessions preceded the final shared-parser refactor; valid
native flags are unchanged, and the final full suite/typechecks cover that refactor.

## October 23 local context transport and diagnostic gate follow-up

The [October 23 records](packages/engine/evaluation/records/2026-10-23/local-context-followup/README.md)
preserve three local-model native runs (including the final scorer/dependency refresh),
a hosted project-hook check, provider-boundary observations and role replays. Each local
run supplies the full cited policy in all positive adapter receipts, but answers `unknown`;
its three controls pass. Final hosted `gpt-6-astra` project-hook acceptance passes 4/4.
The installed `qwen3.5:4b-mlx` digest is unchanged; no model artifacts were downloaded.

A temporary loopback HTTP forwarder shows the complete positive adapter context in
Codex's `/v1/responses` request to Ollama 0.35.1, in a developer message after the user
query. No policy appears in the three controls. The captured request reaches the provider
intact, narrowing the October 20 failure beyond host request construction in this run.
The publication fixture removes cache/client metadata and redacts host/fixture paths;
transport hashes remain distinct from published-fixture hashes.

Three rotated replay repeats keep the redacted request and installed model defaults.
Original developer-context requests pass 0/3, as do reordered and minimal developer
variants. Changing only the hook role to system or user yields `11` in 6/6 original-host
comparisons; minimal system/user comparisons pass another 6/6. The minimal absent-policy
control passes 2/3, retaining a malformed thinking-delimiter answer. One reordered
developer request also gives a non-answer. An initial exploratory pass and four completed
attempts from a deliberately interrupted pre-redaction replay remain separate records.
These observations narrow the problem to developer-message handling in this provider/model
combination without separating provider conversion from model behavior. Role substitutions
remain evaluation-only; production hook semantics and local-model acceptance are unchanged.
Sampling, warm state and load are uncontrolled, and some final generation runs overlap.

A regression exposes that native/default-latency scorers accept content-bearing additions
to otherwise matching diagnostic events. Both now share the strict latency evaluator's
schema, rejecting unknown fields, invalid metadata and extra output. Positive scoring
requires token metadata, and the default scorer verifies the output event name. Production
adapters are unchanged. The failing old-code regression and subsequent passing checks
remain recorded.

A refreshed audit reports Next.js and Zod findings. Next.js and eslint-config-next move
from 16.3.8 to 16.4.3; Zod moves from 4.5.4 to 4.6.7. Clean `npm ci`, full build,
typechecks, website lint and 180 deterministic tests pass; one opt-in model test is skipped.
After a separate toolchain refresh, Vitest moves from 5.0.0 to 5.0.5 in all five
workspaces and its compatible Vite dependency moves from 8.2.2 to 8.3.5. Final clean
installation, build, typechecks, lint and all 180 tests pass again. Both full and
production audits report zero findings; the earlier development-only audit remains recorded.
A static website browser smoke check verifies home/demo interaction, download navigation, Windows
unavailability and setup navigation, with no browser errors/warnings. A screenshot is
retained. Responsive acceptance was not repeated.

After generation and suite work, serial strict adapter latency passes 14/14 at the actual
2,000/3,000 ms budgets in 307–2,028 ms, and actual-default normal paths pass 8/8 in
311–372 ms. These exclude native-host/model overhead. Publication hashes and a manifest
preserve privacy redactions and observed failures. Temporary model, proxy and website
services are stopped. Interactive trust, native desktop/Windows, larger benchmarks,
semantic quality, installers and fresh remote CI remain open.

## October 24–25 native coding-agent and late-query follow-up

The [native coding-agent records](packages/engine/evaluation/records/2026-10-24/native-agent-followup/README.md)
extend the earlier four-case constrained-tool benchmark to seven small JavaScript
tasks using actual Codex shell/edit tools. Each condition gets a fresh Git workspace,
disposable login home, public interface tests, and separate resource-limited behavioral
grading. Shared instructions live in `AGENTS.md`; external policy and hidden probes
are absent from the workspace. Extraction, embeddings and synthesis remain disabled.

One final repeat with requested/receipt model `gpt-6-astra` passes all 21 operational
checks. Othie and full documents each pass 7/7 tasks and 46/46 behavioral probes;
task-only passes 3/7 tasks and 31/46 probes. Task-only misses support, refund, expense
and access-extension behavior. Othie supplies every sentence of the expected policy
document in all six positive cases and injects nothing for the sorting control.
Transport, fixed-policy coverage, native completion, test-command output and workspace
integrity are checked separately. These are synthetic single-function tasks with one
repeat, not realistic multi-file acceptance or a general quality claim.

An initial three-session pilot fails support behavior under Othie despite complete
transport: keyword selection keeps only the prompt's first 20 meaningful terms and
never reaches the task's support subject. It returns brand excerpts instead. The fix
preserves every meaningful term within the profile's query-character limit and uses
balanced quoted SQLite OR expressions. Two failing old-code regressions now pass,
including a 4,000-term prefix through SQLite and both excerpt/rules-only output. A
same-input SQLite comparison recovers the support source from the unchanged original
prompt; unrelated sources can still match. All 40 existing applicability queries have
unchanged term lists. Semantic no-op/classification acceptance is not closed.

The final pilot also moves shared instructions from the user prompt to `AGENTS.md`,
so its native outcomes are not an isolated before/after test of the retrieval fix.
Both prompt versions, initial failure, restricted startup attempts, final trajectories,
objective scores and usage remain recorded. Reported cumulative input tokens are
428,517 task-only, 439,695 full-document and 438,018 Othie; cached input and output
counts are separate. Uncontrolled native turns, caching and provider state support
no causal token-saving or latency claim. No model artifacts were downloaded.

Clean installation, full build, final typechecks, website lint, 189 deterministic tests,
and both dependency audits pass. One opt-in real-model test is skipped. Hosted project
hook controls pass 4/4. After generation and suite work, serial strict adapter latency
passes 14/14 at the actual 2,000/3,000 ms budgets in 258–2,037 ms; actual-default normal
paths pass 8/8 in 260–275 ms. These adapter measurements exclude native generation/tools.
Publication hashes and the manifest are verified against retained files and compiled
artifacts. CI for the preceding `ff38e75` history now passes both runners; new local
commits still need CI. Native Windows/desktop trust and realistic multi-file work remain open.

## October 28 multi-file services and native no-op follow-up

The [multi-file records](packages/engine/evaluation/records/2026-10-28/multi-file-followup/README.md)
add a separately selected corpus of three miniature CommonJS service repositories:
support targets, refund eligibility and an array-only control. The seven-case native
pilot and constrained-tool fixtures remain unchanged. Each trajectory uses a fresh
Git workspace and disposable login home. Three editable modules implement domain
logic, ordered batch processing and a request endpoint; validators, contracts,
instructions and public tests stay protected. Recursive integrity checks reject
nested additions, protected edits, missing/oversized files and symlinks. Hidden
grading runs in a separate resource-limited process with an in-memory relative
module loader, no inherited environment and no Node filesystem/built-in imports.

Two repeats with requested/receipt model `gpt-6-astra` complete all 18 operational
sessions. Full documents pass 6/6 complete gates and 64/64 behavioral probes. Othie
passes every behavioral probe and supplies complete expected policy in all four
policy-dependent tasks, but passes only 4/6 complete gates: both array-only controls
receive unwanted refund excerpts. Task-only passes 2/6 complete gates and 45/64
probes; refund assumptions vary across repeats. Native completion, public tests,
integrity, exact receipt transport, expected-policy/no-op coverage and behavioral
results remain separate gates. The completed run exits 1 because task-only behavior
and Othie no-op checks fail.

The unchanged array task includes `Route solve(request)`. A same-engine diagnostic
finds `request` as its only shared source term and retrieves four refund excerpts
(207 XML tokens). A query-only intervention changing that identifier to `payload`
returns no excerpts; the refund-positive control still returns four. This reproduces
a lexical scope collision, not a production fix or general semantic acceptance.
The native fixtures and production term handling remain unchanged.

Reported cumulative input is 376,087 task-only, 439,310 full-document and 402,102
Othie tokens, with cached input/output separately retained. These small fixed services,
uncontrolled native turns, caching and provider state support no causal token-saving,
latency or general coding-quality claim. They add multi-file integration and repeats;
production-scale repositories, additional models and broader scope acceptance remain open.

Clean installation, full build, final typechecks, website lint, 193 deterministic tests
and both zero-finding audits pass; one opt-in model test is skipped. Hosted project
controls pass 4/4. After all native generation, serial strict adapter latency passes
14/14 at 2,000/3,000 ms budgets (261–2,037 ms), and actual-default paths pass 8/8
at 262–278 ms. Native generation/tools are outside those adapter timings. Restricted
startup/suite IPC failures, an interrupted restricted build and restricted audit DNS
errors remain recorded separately from successful reruns. Publication hashes and a
manifest verify redaction and current artifacts; the evidence verifier regrades every
saved module snapshot. Prior history through `5da7f3e` passed macOS/Windows CI at
that inspection; the October 29 inspection above additionally verifies `9f416fe`.

## October 29 query scope and recall follow-up

The [query-scope records](packages/engine/evaluation/records/2026-10-29/query-scope-followup/README.md)
compare unchanged lexical retrieval with two evaluation-only interventions: removing
`request`, and masking simple function-call argument identifiers. The 27-case corpus
keeps all three native multi-file tasks unchanged and adds paired signature/prose
controls, policy subjects expressed as code, both opposing export policies, and a
4,000-term prefix. Two fresh seeded SQLite/Lance repeats per export mode reverse case
order and rotate strategy order. Reference excerpts and manually supplied whole-document
authoritative rules isolate scope from model extraction/classification and grouping.

Both export modes have the same scores: lexical retrieval preserves 30/30 complete
positive policies but passes only 4/24 no-op checks; removing `request` scores 28/30
and 12/24; argument masking scores 22/30 and 8/24. All final citations are exact and
token counts/caps pass. Removing `request` loses the request-subject query; argument
masking loses telemetry, refund, access and both opposing export policies when their
subject appears only inside the signature. Generic prose collisions remain. The
combined gain from removing `request` cannot compensate for lost recall. Neither
intervention changes production retrieval or closes the original native no-op failures.

The 324 final results retain missing sentences/sources, additional sources, exact
evidence, XML and component timings. Positive scores require every original expected
sentence; extra positive sources are reported separately. All 40 prior applicability
queries retain identical term lists, without repeating model extraction or semantic
filtering. The initial macOS temporary-path citation mismatch is preserved and fixed
by canonicalizing the evaluator root; an end-to-end regression checks mapped exact
citations and refusal to overwrite prior evidence. A mapped intermediate run is also
retained. Each comparison exits 1 because acceptance gates remain unsatisfied.

Clean installation, full workspace build/typechecks, website lint, 198 deterministic
tests and both zero-finding dependency audits pass. One opt-in model test is skipped.
The record-local verifier checks manifests/redaction, final compiled hashes, all final
evidence/token gates, independently recomputed scores, repeat/order integrity,
intermediate results and prior CI steps. No production adapter path changed, and no
new native/model sessions or serial adapter latency measurements were run. Component
timings establish no end-to-end hook latency or host token advantage. The prior
multi-file history through `9f416fe` now passes macOS/Windows CI; the new evaluator
commits still need CI.

## November 1 CI follow-up

The [run for `298dbe9`](https://github.com/TilesOS/othie-ai/actions/runs/41000334837),
inspected November 1, passes clean installation, workspace typechecks and tests on
macOS and Windows, plus Windows startup-script syntax. This verifies the October 29
query-scope evaluator history. The [run and step record](packages/engine/evaluation/records/2026-11-01/policy-guard-followup/ci-298dbe9.json)
retains the full revision and both jobs. Automated jobs do not establish native
Windows host/session acceptance; subsequent local changes still need CI.

The November 1 [full audit and compatibility inspection](packages/engine/evaluation/records/2026-11-01/policy-guard-followup/checks/audit-analysis.json)
finds 16 moderate development dependency entries from the newly reported
[minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249); the
production-only audit remains clean. Patched 11.0.1 uses a different module API
from installed legacy v3 ESLint-rule consumers. No forced override, incompatible
ESLint/Next-config downgrade or audit suppression was applied. A compatible
development-toolchain migration remains open; exploitability through this
project's lint inputs was not established.

## November 1 guarded scope and counterexample follow-up

The [guarded scope records](packages/engine/evaluation/records/2026-11-01/policy-guard-followup/README.md)
retain the original 27 cases and add 18 counterexamples under an opt-in corpus.
The fourth evaluation-only strategy preserves call arguments when a query contains
policy/requirement vocabulary; otherwise it uses simple argument masking. Providers
remain disabled. Two fresh SQLite/Lance repeats per export mode reverse cases and
rotate strategies. Reference excerpts and manually seeded whole-document rules
keep extraction and classification outside this comparison.

The vocabulary guard preserves all 30 original positive checks and passes 8/24
original no-ops per export mode, compared with lexical 30/30 and 4/24. On the added
cases it scores 14/18 positives and 4/18 no-ops; lexical scores 18/18 and 0/18.
The guard loses two implicit refund requests on every repeat. Quoted/negated and
incidental policy words also retain unwanted context. Telemetry still retrieves
through consent outside its signature, so term loss alone is not counted as recall
loss. The guarded candidate fails acceptance and production retrieval is unchanged.

All 720 results have exact citations and accurate counts within the 500-token cap;
judgments and evidence are stable across repeats. All 324 paired prior results
retain identical queries, terms, evidence, XML and judgments. Separate original/
counterexample scores prevent original-corpus gains from concealing the new recall
failures. All 40 prior applicability queries retain terms, without repeating model
extraction or filtering. The initial incorrect telemetry test assertion is retained
and corrected without changing fixtures or the candidate.

Clean installation, full build/typechecks, website lint and 200 deterministic tests
pass, with one opt-in model test skipped. The production audit is clean; the new
development audit finding above remains open. Publication and manifest checks
verify current compiled hashes, independent scores/subsets, citations, token caps,
repeat/order integrity, prior paired evidence and CI. No native/model sessions or
adapter latency probes were rerun for this offline evaluator change. Component
timings establish no hook latency, semantic applicability or host token advantage.
New local commits still need remote CI.

## November 2 lint compatibility follow-up

The [lint compatibility records](packages/engine/evaluation/records/2026-11-02/lint-compatibility-followup/README.md)
retain five website tests that execute the installed ESLint configuration against virtual
files. They check Next/React/accessibility/TypeScript diagnostics, React custom
component globs, import exception globs, accessibility control-component globs,
and generated-output ignores. Each glob rule has a matching and nonmatching
control; these include legacy callable-minimatch branches absent from normal site
lint. Clean installation, full build, workspace typechecks, website lint and all 205
tests pass, with one opt-in model test skipped. The build-generated `next-env.d.ts`
path change was restored and final typechecks passed again. The preceding guarded
scope evidence verifier also passes. CI now also runs website lint on both runners.
Remote acceptance of the new tests/workflow change remains open.

The refreshed full audit still reports the same 16 moderate development entries.
Registry metadata still lists minimatch 3.1.5 as the latest v3 release and 10.2.6
as the latest v10 release; the newer Next ESLint config retains legacy plugin
dependencies; ESLint 10.14.0 still declares affected minimatch 10.2.6. A separate
process probe substitutes actual minimatch 11.0.4 exports into the three legacy
consumers: all throw callable-minimatch `TypeError`s, versus all three expected
diagnostics with the installed modules. This API probe changes no module files
or dependencies and is not a full migration or exploitability assessment. No
dependency migration or advisory suppression has been applied. These checks
prepare a migration; they do not resolve the finding. The production audit stays clean.

The [run for `5937f7c`](https://github.com/TilesOS/othie-ai/actions/runs/41387563741),
inspected November 2, passes clean installation, workspace typechecks/tests and
Windows startup-script syntax on both runners. The [run and step record](packages/engine/evaluation/records/2026-11-02/lint-compatibility-followup/ci-5937f7c.json)
verifies the full revision and closes the November 1 guarded-scope history's CI
gap. New local commits still need CI; native Windows/session acceptance remains open.
No native/model sessions or adapter latency probes were rerun for this lint-only change.

## November 3 broader lint glob follow-up

The [glob parity records](packages/engine/evaluation/records/2026-11-03/glob-parity-followup/README.md)
add 49 virtual-file controls across six installed lint rules. Matches/nonmatches
cover component and path patterns, braces, extglobs, classes, negation, hidden
files, basename matching, comments and Unicode. Import internal-module controls
exercise the legacy `makeRe` API; PascalCase and namespace-import checks exercise
`noglobstar`/`matchBase` options. All controls pass with installed minimatch 3.1.5.

Fresh-process v11.0.4 cache interventions fail the migration gate: raw exports
pass 0/49 (43 callable failures and six `makeRe` access failures); a callable
wrapper copying the namespace properties passes 42/49. That wrapper still fails
all six internal-module cases because v11 exports neither top-level nor prototype
`makeRe`. It also changes `import/no-namespace`: ignore pattern `?` suppresses a
diagnostic for `pkg/😀` which legacy v3 reports. Matching BMP and ASCII controls
remain. A callable adapter alone is therefore insufficient. This is an isolated
API/behavior comparison, not an installed override or complete toolchain migration.

The fixed candidate matches the preceding record's registry integrity and entry
hash; all 90 recorded files across its four installed packages still match. Fresh
registry metadata retains legacy v3 at 3.1.5 and all three latest plugin dependencies
at `^3.1.2`. The production audit remains clean, while the full audit retains the
same 16 moderate development entries. Dependencies and production retrieval are
unchanged; no advisory suppression or major override was applied.

Full build, workspace typechecks, website lint and 254 deterministic tests pass,
with one opt-in model test skipped. After restoring the build-generated
`next-env.d.ts` path change, all workspace typechecks pass again. No clean install
was repeated. The preceding evidence verifier passes; the new verifier checks
manifests/redaction, sources, all fixture judgments, API/behavior failures, candidate
identity, test totals and audits. GitHub queries return no CI runs for the full
`17cf004` and `2fde37d` revisions, so their lint changes and new local commits still
need remote CI. No native/model sessions or adapter latency probes were rerun.

## November 6 parser glob and advisory-scope follow-up

The [parser migration records](packages/engine/evaluation/records/2026-11-06/parser-glob-followup/README.md)
track a material upstream advisory revision: GHSA-g3hv-75wg-m249 was updated
November 4 to affect `>=7.0.0 <11.0.1`, rather than the prior `<11.0.1` range.
The fresh full audit now reports eight moderate development entries, down from
sixteen, while production remains clean. This is a metadata correction, not a
dependency remediation or suppression. Legacy callable-plugin consumers retain
minimatch 3.1.5 outside the revised range; the affected installed dependency is
10.2.6 under `@typescript-eslint/typescript-estree` 8.70.0. Latest estree metadata
(8.72.1) still declares `^10.2.2`.

Thirty new controls exercise the actual TypeScript parser project service's
`allowDefaultProject` matching, with isolated synthetic projects and cache cleanup.
Accepted files must return a program with a verified `number` type; exclusions,
overly broad globs and configured-project conflicts must return the expected
error classification. These cover a branch ordinary website lint does not enable.
Installed dependencies pass 30/30. A fresh-process parser-only intervention with
minimatch 11.0.5 passes 28/30: `?.ts` starts accepting `😀.ts`, while `??.ts`
stops accepting it. The named API works, but the change both widens and narrows
file admission. A parser-only major override therefore fails behavior preservation.
The other 28 controls, including BMP/combining Unicode, dotfiles, nested paths,
braces, extglobs and negation, retain their expected judgments.

Fresh 11.0.5 interventions in the three legacy plugins also retain the November 3
results: installed 49/49, raw 0/49, callable 42/49. The callable intervention still
has six missing-`makeRe` failures and an independent Unicode diagnostic change.
No repository dependency, lockfile, override, shim or production retrieval change
was applied. Candidate registry integrity and file hashes for its four installed
public packages are recorded. These probes are isolated cache interventions, not
an installed toolchain migration or exhaustive equivalence/exploitability proof.

Full build, workspace typechecks, website lint and all 284 deterministic tests
pass; one opt-in real-model test is skipped. The restricted Next.js build was
interrupted after it stopped producing output; the build with local process access
passes. Build-generated `next-env.d.ts` paths were restored, then workspace
typechecks passed again. Engine process tests ran with local IPC access. The
November 3 evidence verifier passes; no clean installation was repeated because
repository dependencies are unchanged.

The [run for `c7ea37d`](https://github.com/TilesOS/othie-ai/actions/runs/41584677601),
inspected November 6, passes on macOS and Windows: clean installation, workspace
typechecks, website lint, tests and Windows startup-script syntax. The
[full revision/job record](packages/engine/evaluation/records/2026-11-06/parser-glob-followup/checks/ci-c7ea37d.json)
closes the November 2–3 lint/workflow history's CI gap. New parser-control and
evidence commits still need remote CI. Native Windows/session acceptance remains
open. No native/model sessions, adapter latency probes, semantic-scope experiments,
installer/signing work or model downloads were performed in this follow-up.

## November 7 installed-parser reachability follow-up

The [reachability records](packages/engine/evaluation/records/2026-11-07/parser-reachability-followup/README.md)
add four regression tests and a fresh-process observation of the installed CJS
parser dependency. The advisory's amplification requires `optimizationLevel >= 2`.
All seven declared direct minimatch consumers were resolved against the current
lockfile: estree alone uses affected 10.2.6; the other six use legacy 3.1.5.

Virtual TSX and JS lint under the current website config has no project or
project-service setting and makes zero affected matcher calls. All 30 existing
project-service controls preserve their original outcomes, including typed-program
checks. Their 26 matcher calls use exactly `{ dot: true }` and effective optimization
level 1, without entering either level-two phase. Three synthetic globstar/parent
patterns are rejected by estree before matching. A tiny direct level-two control
enters both phases and expands one pattern to two, verifying instrumentation.
The first positive-control pattern entered both phases without expanding; that
failed test and trace are retained, and the final fixture supplies the required
trailing components. Instrumentation forwards unchanged arguments/results and runs
only in an isolated subprocess.

These are observed guards on the checked path, not universal non-exploitability
or package remediation. Fresh audits still report eight moderate development
entries and zero production findings. Current v10 releases still end at 10.2.6;
latest estree 8.72.1 still declares `^10.2.2`. The prior v11 Unicode admission
regressions remain recorded. No dependency, override, shim or suppression changed.

Full workspace build, typechecks, website lint and all 288 deterministic tests
pass, with one opt-in real-model test skipped. After restoring build-generated
`next-env.d.ts` paths, typechecks and lint pass again. Process tests use local IPC
access. The November 6 evidence verifier passes; clean installation was not repeated
because dependencies are unchanged. The new verifier checks source/publication
integrity, traces, dependency resolution, audits, test totals and partial CI.

The [run for `21f590e`](https://github.com/TilesOS/othie-ai/actions/runs/42167019665)
passes Windows clean installation, workspace typechecks, website lint, tests and
startup-script syntax. Its macOS job was cancelled with no recorded steps, and
the run is cancelled overall. The [revision/job record](packages/engine/evaluation/records/2026-11-07/parser-reachability-followup/checks/ci-21f590e.json)
therefore closes only the November 6 parser history's Windows CI gap. macOS CI
for that history and all CI for the new reachability controls remain open.
No native/model sessions, adapter latency or semantic-scope experiments were rerun.

## November 7 local binding scope follow-up

The [local binding records](packages/engine/evaluation/records/2026-11-07/local-bindings-followup/README.md)
return to the remaining semantic-scope work with an evaluation-only candidate.
Instead of masking every call argument or requiring explicit policy words, it
masks arguments/named variables in sentences containing local-operation cues,
plus narrow CSS and literal-rendering phrases. No labels or policy documents
enter the candidate. The original 27 cases and 18 guard counterexamples remain
unchanged; 12 diagnostic cases add mixed sentence boundaries, negation, active
quoted policy subjects and local function/quoted-variable collisions.

Two fresh SQLite/Lance repeats per export mode preserve all 720 prior baseline
rows' queries, terms, evidence, XML and judgments. All 1,140 new rows pass exact
citation and 500-token gates with stable evidence across repeats. The candidate
preserves original positives 30/30 and prior guard positives 18/18, recovering
both implicit refund requests lost by the vocabulary guard. Full scores are
54/60 positives and 38/54 no-ops per export mode. Three new positive cases lose
refund evidence: same-sentence mixed work, numeric policy limits and negated
sorting. Function/quoted-variable names and six preceding no-op cases still
retrieve unwanted evidence. The candidate fails acceptance and is not adopted.
The extension was authored alongside the hypothesis, not held out; controlled
repeat counts do not establish statistical generalization.

Full build, workspace typechecks, website lint and 291 deterministic tests pass;
one opt-in model test is skipped. Ten focused scope tests pass. Restricted process
tests failed eight socket-dependent cases; all pass with local IPC access. The
restricted Next.js build stalled and was interrupted; the full build with local
process access passes. Generated `next-env.d.ts` changes were restored, then
typechecks and lint passed again. The prior parser/scope verifiers passed before
rebuilding the evaluator; the new verifier independently checks all scores,
subsets, source/compiled hashes, citations/tokens, order/repeats and paired rows.
No dependency changes, fresh audit, clean install, remote CI inspection,
native/model sessions or adapter latency probes were performed. New scope
controls still need macOS/Windows CI. Next distinguish local and policy intent
within sentences, negated operations and quoted/function identifiers while
preserving implicit subjects, all qualifiers and both opposing requirements.

## November 8 clause binding scope follow-up

The [clause binding records](packages/engine/evaluation/records/2026-11-08/clause-bindings-followup/README.md)
add a separate evaluation-only candidate and 17 diagnostic counterexamples while
preserving all 57 prior cases and five prior strategies. Clause boundaries outside
quotes/parentheses, balanced-call erasure, quoted variable handling and narrower
numeric/negation cues recover the three preceding positive failures and the two
function/quoted-variable no-ops. No fixture labels or source vocabulary enter the
candidate, and production retrieval is unchanged.

Two fresh SQLite/Lance repeats per export mode preserve all 1,140 preceding rows'
queries, terms, XML, evidence and judgments. All 1,776 new rows pass exact citation
and 500-token gates, with stable evidence across repeats. Per export mode, the
candidate retains prior positives 60/60 and passes prior no-ops 42/54. Full scores
are 78/82 positives and 50/66 no-ops. Two new positive cases lose isolated export
or refund subjects under trailing qualifications or adverbial negation. Two new
no-ops retain `request` under negated sorting or a negated policy cue. Six prior
generic-word/layout/chart no-ops also remain. The candidate fails acceptance.
The initial trailing-company test unexpectedly passed through independent
customer-record vocabulary; its query is retained alongside a new isolated-subject
failure, initial source snapshots and the failed test log. These diagnostic cases
were developed with the hypothesis and are not held-out validation.

Full build, workspace typechecks, website lint and 296 deterministic tests pass;
one opt-in real-model test is skipped. Fifteen focused scope tests pass. Build and
process tests used local process/IPC access; generated `next-env.d.ts` paths were
restored before final typechecks and lint. The prior local-binding verifier passed
before rebuilding; the new verifier checks independent scores, all four subsets,
complete sentences, paired rows, ordering/repeats, citations/tokens, source/compiled
hashes, the initial iteration and partial CI. No dependency change, clean
installation, audit refresh, native/model session or adapter latency probe was performed.
Initial snapshots use `.ts.txt` after a discovery check caught the archived test
being collected; the corrected listing contains only the intended 33 engine files.

The [run for `4c34b0f`](https://github.com/TilesOS/othie-ai/actions/runs/42516720548)
passes Windows installation, workspace typechecks, website lint, tests and startup
syntax. macOS was cancelled with no recorded steps, and the run is cancelled
overall. The [revision/job record](packages/engine/evaluation/records/2026-11-08/clause-bindings-followup/checks/ci-4c34b0f.json)
therefore closes only Windows CI for the preceding parser/reachability/binding
history. macOS for that history and both runners for the new controls remain open.
No push or CI rerun was performed. Next separate negated operations from negated
policy lookup, associate trailing qualifications with their subjects, and address
generic prose/layout terms while preserving all 74 cases and four subset scores.

## November 10 qualified binding scope follow-up

The [qualified binding records](packages/engine/evaluation/records/2026-11-10/qualified-bindings-followup/README.md)
add a separate evaluation-only candidate and 16 diagnostic cases while retaining
all 74 prior cases and six prior strategies. Delimiter-aware association connects
narrow trailing company qualifications to their immediate subjects. Negated
policy lookup no longer protects a local call, and replacement instructions can
retain a preceding negated operation's subject. No fixture labels or policy text
enter the candidate. Production retrieval is unchanged.

Two fresh SQLite/Lance repeats per export mode preserve all 1,776 preceding rows'
queries, terms, XML, evidence and judgments. All 2,520 new rows pass exact citation
and 500-token gates, with stable evidence across repeats. Per mode, all prior
positives survive (82/82 across repeats), and prior no-ops improve to 54/66.
All four named clause-extension failures are recovered. Full scores are 94/98
positives and 68/82 no-ops. Six prior generic-word/layout/chart cases still fail;
three new cases expose an unsupported trailing formulation, a distant antecedent
and false subject carryover into a numeric-comparator task. The candidate fails
acceptance and is not adopted. New cases were authored for this hypothesis;
independent scope validation remains open. Keeping lexical terms on 40 earlier
applicability queries establishes compatibility only.

Positive recall tolerates extra sources in the existing scoring protocol. The
candidate's 56/98 positive rows with additional evidence per mode show why this
must remain distinct from precise applicability: only 40/98 pass recall with no
extra sources. The verifier independently checks those counts. Next add an
explicit positive-task precision metric/gate while preserving historical recall
scores, then address generic vocabulary and antecedent ambiguity and validate
independently of the co-developed corpus.

Full build, workspace typechecks, website lint and 301 deterministic tests pass;
one opt-in real-model test is skipped. Twenty focused scope tests pass. Full build
and process tests use local process/IPC access; generated `next-env.d.ts` paths
were restored before final typechecks and lint. The prior clause verifier passed
before rebuilding. The new verifier checks independent scores, all five subsets,
complete sentences, extra sources, paired rows, order/repeats, citation/token
gates, source/compiled hashes and partial CI. No dependency change, clean install,
audit refresh, native/model session or adapter latency probe was performed.

The [run for `ed3dcdb`](https://github.com/TilesOS/othie-ai/actions/runs/42668128040)
passes Windows installation, workspace typechecks, website lint, tests and startup
syntax. macOS was cancelled without steps. One requested retry of that job was
accepted; attempt 2 again completed as cancelled without macOS steps. The
[initial record](packages/engine/evaluation/records/2026-11-10/qualified-bindings-followup/checks/ci-ed3dcdb.json)
and [retry record](packages/engine/evaluation/records/2026-11-10/qualified-bindings-followup/checks/ci-ed3dcdb-retry.json)
close only the preceding clause history's Windows CI gap. The cancellation cause
is not established. macOS for that history and both runners for the new candidate
remain open. No commits were pushed and no further retries were requested.

## November 11 positive-task precision follow-up

The [precision records](packages/engine/evaluation/records/2026-11-11/positive-precision-followup/README.md)
implement the next measurement step without changing any scope strategy, corpus,
dependency or production retrieval. Protocol `query-scope-shadow-v3` retains
historical recall/no-op/combined scores and adds `precise_correct` per row,
`positive_exact`, positive tasks with additional sources, and raw relevant/retrieved
source-membership counts. Exact positives require complete expected sentences and
zero additional source basenames, plus exact citations and the token cap. Missing
retrieval or incomplete expected evidence cannot pass. Duplicate excerpts/rules
from a source count once per task. Source membership does not establish passage
relevance within an expected document.

Every mode/strategy and subset now exposes separate positive recall, positive
exact, no-op, citation and token gates; all must pass for acceptance, and empty
subsets are unaccepted. Historical `all_correct` remains available; CLI success
now requires `all_precise_correct`. Two fresh SQLite/Lance repeats in both export
modes preserve all 2,520 preceding rows' queries, terms, XML, evidence, source and
sentence diagnostics, citation/token flags and historical judgments. All five
subsets and the fixture hash remain unchanged. Every row passes exact-citation
and 500-token checks, with stable evidence and judgments across repeats.

Per mode, qualified bindings still pass 94/98 positive recall and 68/82 no-ops,
but only 40/98 positives pass the exact gate; 56/98 include additional sources.
Expected source memberships are 114/192 retrieved. All seven strategies fail
acceptance, including the original qualified subset despite its perfect recall.
The [source/task decomposition](packages/engine/evaluation/records/2026-11-11/positive-precision-followup/positive-source-diagnostics.json)
records every failed positive. On the first repeat, qualified bindings add
`brand.md` on 15/49 positive tasks, `facilities.md` on nine and `renewal.md` on
seven, with overlapping task sets. These are diagnostic attributions rather than
established causes or permission to exclude a source globally.

Full build, workspace typechecks, website lint and 305 deterministic tests pass;
one opt-in real-model test is skipped. Sixteen focused metric/retrieval tests pass.
The restricted build stalled and was interrupted; the full build and process
tests pass with local process/IPC access. Generated `next-env.d.ts` paths were
restored before typechecks and lint. The preceding qualified-binding verifier
passed before rebuilding; the new verifier independently recomputes scores,
gates, subsets, source diagnostics, sentences, ordering/repeats, historical row
and score parity, citation/token checks and source/publication integrity.
No clean install, audit refresh, remote CI inspection, native/model session or
adapter latency probe was performed. New precision controls still need both CI
runners; preceding macOS cancellations remain open. Independent scope validation
remains open. Next improve generic-vocabulary precision and antecedent handling
using the decomposed failures while preserving qualifiers, opposing requirements,
all historical cases/scores and the new gates; validate independently before
considering production adoption.

## November 12 scope transfer follow-up

The [transfer records](packages/engine/evaluation/records/2026-11-12/scope-transfer-followup/README.md)
test the seven unchanged strategies beyond the cumulative diagnostic corpus.
Eight new synthetic documents and 30 tasks were committed in `1619601` before
their first run; evaluator support followed in `6753196`. New domains include
retention, uploads, guest credentials, notifications, opposing deployment standards,
writing and scheduling. Seventeen positives include generic subjects, negative
rules, mixed tasks and qualifications; thirteen no-ops cover local code/prose,
quoted/incidental cues and malformed calls. The author knew the preceding
failures and implementations: this is a frozen transfer diagnostic, not blinded
or independently authored validation.

`--corpus scope-transfer` seeds only the eight new documents and uses the same
sentence, source, citation and 500-token gates. Two fresh SQLite/Lance repeats in
each export mode produce 840 rows with stable evidence/judgments, reversed case
order and rotated strategy order. Rules-only still uses manually supplied
whole-document rules; extraction, providers, native hosts and adapter latency
are outside this measurement. Default selection and historical cases are unchanged.

Per mode, lexical retains all 34/34 positives but passes only 4/34 positive exact
and 4/26 no-op checks. Qualified bindings pass 30/34 recall, 4/34 positive exact
and 16/26 no-ops, with 38/72 expected/retrieved positive source memberships.
They include extra sources on 30/34 positives and lose the trailing `as required`
and distant antecedent upload subjects. Every strategy fails acceptance despite
exact citations and token caps. Documents disclaiming a topic still retrieve on
that topic; shared defaults and query scaffolding also retain unrelated sources.
Real generic-subject positives and opposing negative rules remain scored rather
than excluded to improve precision. No candidate was changed after observing
the transfer results; source precision does not establish within-document relevance.

A separate historical rerun preserves all 2,520 preceding rows field-for-field
except measured component time, all summary scores/gates/subsets, and every
prior compiled component hash except the extended evaluator entry point.
The preceding precision verifier passed before rebuilding. The new verifier
independently recomputes all row judgments and aggregate scores, validates
citations/XML token counts, ordering/repeats, the frozen fixture Git blob,
historical parity and source/publication integrity. Its initial self-denylist
privacy-scan failure is preserved; the corrected scan passes without judgment edits.

Full build, workspace typechecks, website lint and 308 deterministic tests pass;
one opt-in real-model test is skipped. Nineteen focused tests pass. Full build
and process tests use local process/IPC access; generated website `next-env.d.ts`
paths were restored before typechecks and lint. No clean install, audit refresh,
remote CI inspection, model/native-host session or standalone adapter latency
probe ran. New transfer controls still need both CI runners; the preceding macOS
cancellations and independent human scope validation remain open.

Next distinguish affirmative policy subjects from meta-document disclaimers and
generic query scaffolding while preserving exceptions, real negative rules,
opposing requirements and every historical gate. Keep the transfer record fixed.
Any strategy informed by it needs a further separately authored corpus and
independent review before production adoption.

## November 14 scope term ablation follow-up

The [term ablation records](packages/engine/evaluation/records/2026-11-14/term-ablation-followup/README.md)
trace exact query-term overlaps to original source sentences and probe each
document-matching qualified-binding term alone and with that term removed.
`--diagnostics term-ablation` is opt-in for the historical qualified-binding and
transfer corpora. Probe generation uses no expected source labels. Baseline
queries run before any probes in each fresh store; no existing strategy, fixture,
dependency or production retrieval is changed. The trace preserves disclaimers,
prohibitions, exceptions and opposing sources rather than treating negation as
an exclusion rule.

Two fresh repeats per corpus/export mode produce 1,296 retrieval probes and 480
case traces. All 3,360 baseline rows except component time and every summary
score/subset/gate match the preceding frozen transfer/historical records. All
preceding compiled component hashes except the extended evaluator entry point
are unchanged. Every probe passes exact citations and the 500-token cap, with
stable evidence and judgments across repeats. All seven baseline strategies
still fail acceptance; these probes do not constitute a new applicability strategy.

Single-term `upload` and `guest` queries retrieve both their genuine policies and
documents disclaiming those subjects. `use` and `through` independently retrieve
writing and scheduling references. The [derived findings](packages/engine/evaluation/records/2026-11-14/term-ablation-followup/findings.json)
report every uniform single-term removal, using only the first repeat per mode
to avoid inflating task counts. Removing `defaults` makes the notification task
exact but loses the real generic-defaults request. Removing `upload` improves
selected precision while losing two required upload tasks; removing `guest` and
historical `telemetry` likewise loses two required positives each. `use`,
`through` and `customer` improve selected known cases without observed recall
loss in these corpora, but leave many failures and have no independent validation.
No stopwords are changed. Single-term deployment probes retain both permission
and prohibition; guest probes retain the complete credential prohibition and
expiration. A sentence overlap does not establish assertion scope or semantic
applicability, and source changes can also reflect ranking/packing.

Full workspace build, typechecks, website lint and 314 deterministic tests pass;
one opt-in real-model test is skipped. Twenty focused diagnostic/scope/metric
tests pass. Build and process tests use local process/IPC access; the generated
website reference was restored before typechecks and lint. The prior transfer
verifier passed before rebuilding. The new verifier independently recomputes
sentence traces, probe plans, full evidence judgments, source differences,
scores, repeat stability, frozen baseline parity and source/publication integrity.
No clean installation, audit refresh, remote CI inspection, native/model session
or standalone adapter latency probe ran. Existing CI and independent review gaps
remain open. Shared compiler caches make probe component times unsuitable for
latency comparisons.

Next develop a separate evaluation-only assertion/subject candidate from these
traces: distinguish meta-document disclaimers from genuine negative rules and
handle query scaffolding in context, while preserving affirmative document
subjects, real generic requests, exceptions, opposing requirements, both fixed
corpora and all historical gates. Keep antecedent failures visible. Any informed
candidate still needs further separately authored cases and independent review
before production adoption.

## November 18 assertion and subject follow-up

The [assertion and subject records](packages/engine/evaluation/records/2026-11-18/assertion-subject-followup/README.md)
compare two opt-in evaluation arms after the seven frozen baselines.
Assertion-only admits retrieved sources on overlap outside recognized document
scope disclaimers. Assertion-subject adds contextual query changes for explicit
policy wrappers, call connectors, subject-specific defaults, and immediate
trailing company qualifications. Both pass original evidence into the shared
packer with the existing cap and complete-sentence, citation, recall and
precision gates. Across two fresh repeats and both export modes, 960 candidate
rows have stable evidence, exact citations and valid caps. All 3,360 baseline
rows match except component time, and all baseline summaries and gates match.
A clean-install rerun confirms the same results. Production retrieval and the
two frozen corpora retain their existing implementations and data.

Per mode, assertion-only improves historical positive exact from 40/98 to 60/98
and transfer from 4/34 to 20/34. Assertion-subject reaches 88/98 and 28/34,
with recall of 96/98 and 32/34 and no-op scores of 78/82 and 20/26.
Both candidates preserve the passing qualified-binding judgments in these
fixtures. Assertion-subject recovers the immediate trailing qualification in
both corpora and retains the bare defaults request, negative rules and
opposing requirements. It still misses the distant refund and upload
antecedents, retains incidental and local evidence, and changes one of the 40
older applicability query term traces. Both candidates fail acceptance.
The next scope work needs to distinguish a real distant policy antecedent
from an unrelated local operation and reduce shared-subject collisions. Keep
the unsuccessful rows and add separately authored cases and independent
judgment before evaluating production adoption.

Clean install, all workspace builds and typechecks, website lint and 318
deterministic tests passed. One opt-in real-model test was skipped. The
initial audit reported one production package entry covering two Next.js
advisories. Updating Next.js and its ESLint config to 16.4.6 cleared that
entry. The follow-up production audit reports zero findings and the full
audit reports seven moderate development entries. TypeScript ESLint 8.73.0
now consumes minimatch 11, but the isolated 11.0.9 parser comparison still
reverses both astral filename controls. The current parser stays pinned
pending a compatible migration or explicit review of that behavior.

The [latest pushed run for `4db79b5`](https://github.com/TilesOS/othie-ai/actions/runs/43680097308)
passes Windows verification through the term diagnostics. Its macOS job
annotation identifies an unsupported `macos-14` configuration. GitHub
retired the runner on November 2. The workflow now pins `macos-15` and the
updated YAML matrix passes local validation. Verify the new macOS and
Windows matrix on GitHub once this revision is published. Native host,
model-consumption, and hook-latency acceptance remain open.

## November 21 policy reference follow-up

The [policy reference record](packages/engine/evaluation/records/2026-11-21/reference-followup/README.md)
adds two evaluation-only variants and a frozen corpus of eight synthetic documents
and 20 tasks. `reference-only` carries a single call argument through a bounded
sequence of replacement instructions and filters selected local clauses.
`reference-focus` additionally uses an explicitly named policy and suppresses a
one-term overlap when another source matches that term and more query terms.
Neither uses expected source labels for retrieval. Both preserve the original
sentences of each admitted source under the same 500-token cap.

Across two repeats and both export modes, 1,120 candidate rows have stable evidence
and exact citations. All 3,360 historical/transfer baseline rows and 960 prior
assertion rows match except component time, and prior summaries match. Both variants
recover the distant refund and upload subjects and preserve all previously passing
recall and exact judgments. Per mode, `reference-focus` passes historical positive
recall 98/98, exact 94/98, and no-op 82/82. It passes all transfer gates, with
34/34 positive exact and 26/26 no-ops. On the new corpus it has full recall
(24/24), positive exact 14/24, and no-op 12/16. Shared terms still pull in
unrequested policies, and the ambiguous call and malformed local call fail the
no-op gate. Keep both variants in the evaluator. The new corpus was frozen
before implementation by the same author, so independent review remains open.

The [published run for `45ae572`](https://github.com/TilesOS/othie-ai/actions/runs/44446520279)
passes `npm ci`, all typechecks, website lint and tests on both macOS 15 and Windows.
Windows startup script syntax also passes. This closes the runner-replacement gap
and verifies the preceding assertion, Next.js and workflow commits. November 21
workspace builds, typechecks, lint and 321 deterministic tests pass locally, with
one opt-in real-model test skipped. The reference comparison still needs published
CI. The refreshed audits retain seven moderate development entries and zero
production findings. Native Windows logon startup, interactive host trust,
local-model consumption and native latency remain separate acceptance work.

## November 21 matched policy scope follow-up

The [matched scope records](packages/engine/evaluation/records/2026-11-21/contrast-followup/README.md)
compare all eleven existing strategies on eight synthetic documents and nine
two-prompt contrasts. Each pair changes one span. Eight change the expected
sources, including selected versus unresolved antecedents, company versus
fixture authority, or a second policy request versus a local mention. Both
versions of the ninth pair ask for local deduplication with valid or malformed
call syntax. The fixtures and judgments were frozen before measurement by the
same author. Independent review remains open.

Across 792 rows, all citations are exact and all token caps pass. The prior
3,920 baseline rows, 1,120 assertion rows and 1,120 reference rows match
the preceding commitments except component time, and all scores and gates
match. Per mode, `reference-focus` passes 20/20 positive recall, 2/20 positive
exact and 2/16 no-ops. It passes both members of the replacement intent pair
and fails the other eight pairs. The valid and malformed calls reduce to the
same query terms and both retrieve evidence. All focused output source sets
match their pre-packing sets, which locates the extra evidence in source
admission. The comparison runs through the offline evaluator.

Full build, typechecks, website lint and 321 deterministic tests pass with one
opt-in real-model test skipped. The compiled adapter check passes 24/24 at the
default 2,000 ms deadline, with 257–285 ms parent wall time. The isolated parser
canary still reverses the two astral filename decisions. The fresh audits report
seven moderate development entries and zero production findings. The
[published run for `c2c2b0b`](https://github.com/TilesOS/othie-ai/actions/runs/44975994626)
passes clean install, typechecks, website lint, and tests on macOS 15 and
Windows, including the November 21 reference and matched scope changes.
Windows startup script syntax also passes. Native desktop acceptance remains open.

## November 22 clause request follow-up

The [clause request records](packages/engine/evaluation/records/2026-11-22/request-followup/README.md)
compare source admission per detected request and an additional strict-subset
term filter. Eight new documents and 18 prompts were frozen before the
implementation. Both strategies keep admitted evidence verbatim and use the
shared packer. All 1,408 candidate rows pass citation and token checks. All
4,424 baseline, 1,264 assertion, and 1,264 reference rows on the four preceding
corpora match their archives except component time. Their summaries match.

Per mode, `request-specific` improves the matched pairs from 1/9 to 6/9 and
no-ops from 2/16 to 14/16 against `reference-focus`. On the new corpus it
retains recall of 26/26, improves exact positives from 4/26 to 16/26, and
improves no-ops from 0/10 to 10/10. Both candidates lose the historical
implicit refund replacement. The strict-subset filter also loses the current
rinse standard and the vendor certificate source on earlier controls. All
candidate pre-packing and exported source sets agree. Both arms fail overall
acceptance. Production retrieval continues to use its existing path.

Local workspace build, typechecks, website lint and 324 deterministic tests
pass. One opt-in real-model test is skipped. Both compiled adapters pass all
24 conditions at the 2,000 ms default, with 259–280 ms parent wall time. The
refresh reports seven moderate development audit entries, zero production
findings, and the same parser release tags. Published CI passes through
`c2c2b0b` on macOS 15 and Windows. CI for the new scope evaluator and native
acceptance remain open.

## November 23 request subject follow-up

The [request subject records](packages/engine/evaluation/records/2026-11-23/subject-followup/README.md)
compare an evaluation-only candidate for coordinated subjects, implicit call
replacements, and descriptive index mentions. The new eight-document, 18-prompt
corpus was frozen before implementation. All 776 candidate rows pass citation
and token checks. All 4,928 baseline rows and 1,408 rows each for assertion,
reference and clause-request arms match the five preceding corpora except
component time. Their summaries match.

Per mode, `request-subject` recovers full recall across all six corpora and
passes all 98 historical exact positives. The matched contrasts improve from
6/9 to 8/9 passing pairs. The new corpus passes all 28 positive recall checks,
24/28 positive exact checks and 6/8 no-ops. Competing standards remain an
exact-source failure when a request selects one standard or one policy position.
The candidate regresses on two cold-room prohibition prompts from the preceding
corpus and retrieves incidental evidence on the descriptive-index control.
All candidate source sets match pre-packing and exported evidence. The
candidate fails overall acceptance and remains isolated in the evaluator.

Local build, typechecks, website lint, and 327 deterministic tests pass. One
opt-in real-model test is skipped. The compiled adapters pass all 24 conditions
at the default 2,000 ms deadline, with 261–283 ms parent wall time. The
[published `d591b15` matrix](https://github.com/TilesOS/othie-ai/actions/runs/45232814879/attempts/2)
passes install, typecheck, lint and tests on macOS and Windows. Windows
startup-script syntax passes. The macOS job passed on its targeted retry after
a hosted runner capacity cancellation. The fresh audit and parser results
retain the existing dependency decision. The November 24 follow-up records
published CI for this evaluator. Native acceptance remains open.

## November 24 policy position follow-up

The [policy position records](packages/engine/evaluation/records/2026-11-24/position-followup/README.md)
compare named standards, requested obligations, prohibitions and permissions,
and assertion subjects that also appear as conditions in other sources. Eight
synthetic documents and 18 prompts were frozen before implementation. All
848 candidate rows pass citation and token checks. The six preceding corpora
reproduce 5,432 baseline rows, 1,552 rows each for the assertion, reference and
clause-request arms, and 776 subject rows except for component time.

Per mode, `request-position` preserves prior positive recall and passes all
nine matched pairs. It passes the reference and subject corpora in full,
including both the selected film standard and the comparison of opposing
standards. The new corpus improves exact positives from 10/34 to 32/34 with
2/2 passing no-ops. The compound humidity and lens-cleaning request loses the
cleaning exception once its incidental condition match is removed. The older
dispatch-log prompt gains an unrelated forklift inspection obligation. Both
failures occur in source admission. The candidate fails overall acceptance
and remains isolated in the evaluator.

Build, typechecks, website lint and 330 deterministic tests pass locally. One
opt-in real-model test is skipped. Compiled adapters pass all 24 conditions at
the 2,000 ms default, with 257–287 ms parent wall time. The
[published `4d492d8` matrix](https://github.com/TilesOS/othie-ai/actions/runs/45329579475)
passes install, typecheck, lint, and tests on macOS 15 and Windows, including
Windows startup-script syntax. That run covers the November 23 subject work.
The November 25 follow-up records published CI for the policy position changes.
The November 24 audit refresh reports seven moderate development entries and
zero production findings. Registry tags for the parser and minimatch match the
November 23 comparison.

## November 25 policy action follow-up

The [policy action records](packages/engine/evaluation/records/2026-11-25/action-followup/README.md)
compare action and object alignment within one governing assertion. Eight
synthetic documents and 18 prompts were frozen before implementation. All
920 candidate rows across eight corpora pass complete recall, exact sources,
no-ops, citation and token checks. The seven preceding corpora reproduce their
5,936 baseline rows, 1,696 rows each for the assertion, reference and clause-request
arms, and 848 rows each for the subject and position arms except component time.

Per mode, `request-action` recovers lens-cleaning evidence for the compound
humidity alarm prompt and removes the forklift source from the dispatch-log
request. All nine matched pairs pass. The new corpus improves from 16/28 to
28/28 exact positives and from 2/8 to 8/8 no-ops. Five later admission probes
expose recall regressions for a second governing verb and for a synonymous
action. Two sources that govern the same action under different conditions
still compete when the request selects one condition. The arm remains isolated
in the evaluator. The same author prepared the fixtures, candidate and probes.

Build, typechecks, website lint and 333 deterministic tests pass locally. One
opt-in real-model test is skipped. The compiled adapter baseline passes 24/24
at the default 2,000 ms with 281–298 ms parent wall time. The
[published `45b678c` matrix](https://github.com/TilesOS/othie-ai/actions/runs/45553871436)
passes install, typecheck, lint and tests on macOS 15 and Windows, including
Windows startup-script syntax. It covers the November 24 position evaluator.
The November 26 follow-up records published CI for the action evaluator. The newer parser canary
8.74.1-alpha.2 reproduces both astral filename reversals with minimatch 11.0.9.
The audit reports seven moderate development entries and zero production findings.

## November 26 policy predicate follow-up

The [policy predicate records](packages/engine/evaluation/records/2026-11-26/predicate-followup/README.md)
compare coordinated governing verbs, bounded action paraphrases, and explicit
triggers for the same action and object. Twelve synthetic documents and 22
prompts were frozen first, including all five November 25 probes. The candidate
passes all 1,008 rows, including all nine matched pairs, and reproduces the prior
report hashes across eight corpora after excluding component timings. In each
mode the new corpus improves from 18/34 to 34/34 on complete recall, 10/34 to
34/34 on exact positives, and 8/10 to 10/10 on no-ops.

Both arms pass two of seven later admission probes. The predicate arm misses
an unlisted coordinated verb and a second passive verb. It accepts an
incompatible trigger for a lone source, loses recall when competing rules use
paraphrased triggers, and favors an exact action verb under the wrong trigger
over an alias under the requested trigger. The same author prepared the
fixtures, candidate, and probes. The arm remains isolated in the evaluator.

Build, workspace typechecks, website lint, and 336 deterministic tests pass with
one opt-in real-model test skipped. The compiled adapters pass 24/24 at the
2,000 ms default, with 266–290 ms parent wall time. The
[published `1e414d6` matrix](https://github.com/TilesOS/othie-ai/actions/runs/45655702095/attempts/2)
passes clean install, typecheck, lint, and tests on macOS 15 and Windows, including
Windows startup-script syntax. macOS passed on its targeted retry after the
first job was cancelled before any steps ran. The November 27 follow-up records
published CI for the predicate arm. The new parser canary 8.74.1-alpha.7 repeats
both astral filename reversals. The audit counts remain seven moderate
development entries and zero production findings.

## November 27 policy trigger follow-up

The [policy trigger records](packages/engine/evaluation/records/2026-11-27/trigger-followup/README.md)
compare additional active and passive coordination and bind literal and equivalent
action verbs to requested triggers. The new corpus freezes 16 synthetic documents
and 22 prompts, including all seven November 26 probes. Per mode, the trigger arm
improves complete recall and exact positive evidence from 18/30 to 30/30 and
no-ops from 8/14 to 14/14. All nine matched pairs pass. Citations and token caps
pass across all ten corpora, and report digests match across all nine prior corpora.

The trigger arm loses three historical positives on elliptical or more specific
conditions, leaving 1,084/1,096 exact-evidence passes overall. Two of eight
later admission probes pass. The failures cover passive verb series, irregular
participles, unlisted active verbs with bare objects, event paraphrases, and
conditions distributed across coordinated actions. All changes are restricted
to the evaluator. The same author prepared the fixtures, candidate and probes.

Local build, typechecks, website lint, and 339 deterministic tests pass. One
opt-in real-model test is skipped. Compiled adapter delivery passes all 24
conditions at the 2,000 ms default with 261–285 ms parent wall time. The
[published `c04bb42` matrix](https://github.com/TilesOS/othie-ai/actions/runs/45930497728)
passes clean install, typechecks, website lint and tests on macOS 15 and Windows.
It covers the November 26 predicate evaluator. Windows startup-script syntax
passes. Published CI for the trigger evaluator remains open. The audit and
registry refresh preserve the existing dependency decision.

## November 27 policy event follow-up

The [policy event records](packages/engine/evaluation/records/2026-11-27/event-followup/README.md)
freeze 18 synthetic documents and 26 prompts, including all eight trigger
probes. The evaluation-only event arm binds conditions to individual actions,
recognizes comma-separated and selected irregular passive predicates, and
traces nominal events to earlier assertions in the same source. Per mode,
complete recall and exact positive evidence improve from 14/34 to 34/34 on
the new corpus. All 18 no-ops pass in each mode. The arm recovers the three
historical misses and passes all 1,200 exact-evidence gates across eleven
corpora. All nine matched pairs and every citation and token check pass.
The ten earlier corpora reproduce their archived report digests.

The event arm passes five of ten later admission probes, compared with three
for the trigger arm. The misses involve unfamiliar active verbs in compound
requests, separate subjects in coordinated passive assertions, alternative
conditions, and antecedents in descriptive text. An explicit request about
calling maintenance also admits evidence about maintenance itself. The same
author prepared the fixtures, candidate and probes. Independent judgment and
native latency acceptance remain open.

Build, workspace typechecks, website lint and 342 deterministic tests pass.
One opt-in real-model test is skipped. The compiled adapters pass all 24
conditions at the default deadline with 262–282 ms parent wall time. The
latest published matrix still covers `c04bb42`. The GitHub Actions lookup
finds no run for the local trigger revision `5253c13`. The trigger and event
revisions still need published CI. The lockfile and package manifests match
`c04bb42`, and the registry check finds the same parser and minimatch releases.
Automatic approval review rejected fresh audit requests because they would
transmit the dependency tree to the registry. The preceding audit is the
latest recorded audit evidence.

## November 29 policy coordination follow-up

The [policy coordination records](packages/engine/evaluation/records/2026-11-29/coordination-followup/README.md)
freeze 20 synthetic documents and 24 prompts, including all ten event
admission probes. The evaluation-only candidate grounds additional request
verbs in source predicates, associates elided passive conjuncts with their
own subjects, groups alternative conditions, and resolves selected
descriptive events. It keeps the explicit action in a trigger such as
“before calling maintenance.”

Per export mode, complete recall improves from 22/34 to 34/34, exact positive
evidence from 20/34 to 34/34, and no-ops from 12/14 to 14/14. The candidate
passes all 1,296 exact-evidence checks across twelve corpora, including all
nine matched pairs and all ten event probes. The eleven prior corpora
reproduce their archived report digests. Citation and token-cap checks pass.

The candidate passes six of twelve later admission probes, up from four for
the event arm. Misses include a new verb present only in a source conjunct,
an adjective mistaken for a passive verb, a shared marker across
alternatives, fronted “either,” a locative description, and an event noun
with an explicit object. The same author prepared the fixtures, candidate
and probes. Transfer, independent judgment and native-host latency remain open.

Build, workspace typechecks, website lint and 345 deterministic tests pass.
One opt-in real-model test was skipped. The compiled adapters pass all 24
conditions at the 2,000 ms default, with 257–273 ms parent wall time.

The [published `5ef161a` matrix](https://github.com/TilesOS/othie-ai/actions/runs/46104768807)
passes clean install, typechecking, website lint and tests on macOS 15 and
Windows, with Windows startup-script syntax also passing. It covers both the
trigger and event evaluations. Published CI for the coordination evaluation
remains open. The manifests and lockfile match `5ef161a`, and the registry
refresh finds the same parser and minimatch releases. The earlier audit
remains the latest recorded audit evidence.

## December 1 policy composition follow-up

The evaluation freezes 22 synthetic documents and 26 prompts, including
all 12 November 29 probes. The composition candidate grounds unfamiliar
verbs in matching request and source predicates, distinguishes modified
passive subjects, and resolves selected shared temporal markers, fronted
alternatives, and explicit nominal events.

Per export mode, complete recall and exact evidence improve from 16/34
to 34/34, with 18/18 no-ops for both arms. The composition arm passes
1,400 exact-evidence gates across 13 corpora. It passes all nine matched
pairs and all 12 November 29 probes in their original document set. The
12 prior corpora reproduce their archived report digests. Citation and
token-cap gates pass.

The new candidate passes 6/13 later admission probes, compared with
2/13 for the coordination arm. Failures include a passive modifier read
as an action, postnominal event objects, shared markers with mixed event
forms or distinct objects, and a trailing prerequisite that applies to
both alternatives. The same author prepared these fixtures and probes.
[Composition records](packages/engine/evaluation/records/2026-12-01/composition-followup/README.md)

An independent wording check uses 753 unique question/snippet pairs from
the labeled ShARC test split, restricted to examples with empty scenario
and history. Event, coordination, and composition agree with simple
meaningful-term overlap on every pair. Each retains 238/251 relevant
snippets and rejects 418/502 irrelevant snippets. All 84 irrelevant pairs
with term overlap are admitted, and no pair enters the structured action
path. This measures the fallback on natural questions. Independent
judgments for the structured matcher remain open.
[ShARC results](packages/engine/evaluation/records/2026-12-01/composition-followup/checks/sharc-admission.json) ·
[Published study](https://aclanthology.org/D18-1233/)

Build, workspace typechecks, website lint and 348 deterministic tests
pass. One opt-in real-model test was skipped. The compiled adapters pass
all 24 default-deadline conditions with 258–307 ms parent wall time.
The latest published desktop CI covers `5ef161a`. GitHub Actions returns
no run for the November 29 coordination revision.
[Local adapter run](packages/engine/evaluation/records/2026-12-01/composition-followup/checks/default-latency.json) ·
[Published matrix](https://github.com/TilesOS/othie-ai/actions/runs/46104768807)

Minimatch 11.0.10 repeats both astral filename reversals with the installed
parser and with canary 8.74.1-alpha.7. The installed parser and minimatch
10.2.6 pass all 30 judgments. The manifests and lockfile match `5ef161a`.
The November 27 audit remains the latest audit evidence.
[Parser compatibility records](packages/engine/evaluation/records/2026-12-01/composition-followup/README.md#parser-compatibility)

## December 13 policy event condition and ShARC follow-up

The evaluation freezes the 13 later composition probes and adds 11 controls.
It retains participial subject modifiers, recognizes postnominal event objects,
extends shared temporal markers across conjunctive and disjunctive events, and
applies a trailing prerequisite to both branches of explicit alternatives.

In each export mode, positive recall and exact evidence improve from 16/32 to
32/32, and no-ops improve from 12/16 to 16/16. Across all 14 corpora the
candidate passes 1,496/1,496 exact-evidence checks, all nine matched pairs,
and all 13 earlier probes in their original document set. The 13 historical
output digests reproduce, including the comparison arms. Citations and the
500-token cap pass throughout. The candidate passes seven of 10 later probes,
compared with four for composition. It still misses a prerequisite shared by
alternatives without “either” and a shared prerequisite with two conditions.
It also admits a false positive by reading a gerund-shaped object noun as a
new event. The same author prepared these fixtures and probes.
[Event condition records](packages/engine/evaluation/records/2026-12-13/event-condition-followup/README.md)

On the fixed ShARC test split, the two-term filter rejects 492/502 irrelevant
snippets and retains 201/251 relevant ones. The baseline rejects 418/502 and
retains 238/251. A filter with dev-derived term frequencies retains 218/251
and rejects 473/502. Singular normalization reaches 240/251 recall and
405/502 rejections. All variants trade recall for rejection. No pair in either
split exercises structured action matching. Independent structured judgments
remain open. [ShARC results](packages/engine/evaluation/records/2026-12-13/event-condition-followup/checks/sharc-fallback.json)

Published desktop CI for `6ccd44e` verifies the November 29 coordination and
December 1 composition commits on macOS and Windows. It also passes the
Windows startup-script syntax check. The December 14 hosted runner follow-up
records published CI for the December 13 evaluation and the dependency changes.
[Published run](https://github.com/TilesOS/othie-ai/actions/runs/46581137678) ·
[Job records](packages/engine/evaluation/records/2026-12-13/event-condition-followup/checks/ci-6ccd44e.json)

Minimatch 11.0.13 reproduces both astral filename reversals with the installed
parser, stable 8.75.0, and canary 8.75.1-alpha.19. The installed parser with
minimatch 10.2.6 passes all 30 judgments. The parser edition in the workspace
retains its existing minimatch dependency.
[Parser compatibility records](packages/engine/evaluation/records/2026-12-13/event-condition-followup/README.md#parser-compatibility)

## December 14 production dependency follow-up

The production audit of the prior lockfile flagged `cross-spawn` and the
optional `tar` dependency. `cross-spawn` moves to 7.1.2 within the existing
dependency ranges. A trial `tar` 8.1.8 override fails ONNX Runtime 1.19.2's
archive streaming call. LanceDB 0.42.1 brings in ONNX Runtime 1.30.0 through
its upstream dependency graph and removes `tar` from the lockfile.
[Cross-spawn advisory](https://github.com/advisories/GHSA-w3gc-668g-rf8f) ·
[Tar advisory](https://github.com/advisories/GHSA-25mm-r35j-6hgm)

A clean installation passes. A macOS storage probe reopens a full-text and
vector index written by LanceDB 0.38.0, appends new records, and retrieves old
and new records through the engine. The updated production audit returns zero
findings. The full audit retains seven moderate development entries on the
TypeScript ESLint dependency chain. Build, typecheck, website lint, and 351
deterministic tests pass with the new lockfile. The 14-corpus replay reproduces
all 1,496 exact-evidence results and the archived comparison digests.
[Storage probe](packages/engine/evaluation/records/2026-12-13/event-condition-followup/checks/lance-upgrade.json) ·
[Audit results](packages/engine/evaluation/records/2026-12-13/event-condition-followup/checks/dependency-audit.json)

## December 14 hosted macOS runner follow-up

The first published run for `5886422` passes installation, typecheck, lint,
tests, and startup-script syntax on Windows. GitHub cancels the `macos-15`
job before checkout and reports that no hosted runner acquired it. The job
annotation identifies capacity constraints on macOS ARM64. Local macOS
typecheck, lint, and 351 deterministic tests pass on the same revision.
[Initial run](https://github.com/TilesOS/othie-ai/actions/runs/49324962669/attempts/1) ·
[macOS job annotation](https://github.com/TilesOS/othie-ai/actions/runs/49324962669/job/151778184491)

The targeted macOS retry acquires an ARM64 runner and passes clean install,
typecheck, lint, and tests at `5886422`. The original Windows result carries
forward. The hosted jobs pass 351 tests on macOS and 350 on Windows. Both skip
the opt-in model test, and Windows also skips the platform-specific native
process timeout test. GitHub reports the full matrix successful on attempt 2.
[Successful retry](https://github.com/TilesOS/othie-ai/actions/runs/49324962669/attempts/2) ·
[Attempt records](packages/engine/evaluation/records/2026-12-13/event-condition-followup/checks/ci-5886422.json)

When a job has no steps and GitHub reports that no hosted runner acquired it,
rerun the affected job to verify the original commit while retaining the
other matrix results. The retry uses the same revision and runner label.
[GitHub's targeted retry documentation](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs#re-running-a-specific-job-in-a-workflow)

## December 26 policy prerequisites and independent questions

The evaluation freezes the ten December 13 probes and adds 18 controls.
It distinguishes short compound objects from events and carries a trailing
prerequisite across alternatives with or without “either.” Separate
branch conditions stay local. Some paired positive conditions split into
two triggers. In each export mode the candidate improves exact positives
from 20/34 to 34/34 and no-ops from 16/22 to 22/22. The replay passes
1,608 exact checks, all nine matched pairs and all ten prior probes in
their original document set. It reproduces 184 historical reports.
[Protocol and replay](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/README.md)

The same author prepared 14 later probes. The candidate passes nine, up
from seven. It loses an event with a bare plural object, retains a false
event in a longer compound noun and misses disjunctive and plural
prerequisites. The comparison remains evaluation-only.
[Admission outcomes](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/run.json)

On the fixed ShARC dev and test splits the multiword subject rule rejects
five and 19 more irrelevant snippets, respectively. It preserves every
previous lexical hit on a relevant snippet. Applying the rule to one-word
subjects loses a relevant timing question. A further 577 training pairs
exclude questions and snippets appearing in either earlier split. The
multiword rule preserves recall and rejects eight more irrelevant snippets.
Three pairs share one permission question and enter the structured path.
Both structured comparisons miss all three relevant sources. They contain
an introductory permission requirement and a list. None tests a requested
trigger. [Dev and test](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/checks/sharc-subject.json) ·
[Disjoint wording](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/checks/sharc-transfer.json)

## December 26 grouped packing and source spans

Grouping the labeled snippets by question exposes errors that single-pair
checks miss. At 500 tokens the unfiltered engine returns complete evidence
for 149/170 positive test questions with excerpts and 156/170 with rules.
The multiword filter preserves both sets and improves no-ops from 222/275
to 234/275. The prerequisite candidate loses nine and twelve previously
complete positives, respectively. Production admission stays unchanged.
[Grouped results](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/README.md#grouped-results-after-the-citation-fix)

The original packer joined qualifications with a single space, altering
nine excerpts across the three splits. The engine now copies contiguous
spans of the parsed text. Chunking and extraction use the same sentence
offsets and retain internal whitespace. Overlap yields to the next whole
unit when both cannot fit. The first start with the new chunk format
queues a rebuild of existing documents. An ingestion test verifies that
the next restart retains the new revision. File parsers can still normalize
formatting before chunking.

On replay all citations are verbatim, token limits pass and all 24
split, strategy and mode combinations preserve evidence and order after
whitespace normalization. The source checks use the original text.
[Original failures](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/checks/sharc-packing-before.json) ·
[Recheck](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/checks/sharc-packing.json)

## December 26 dependency and desktop follow-up

The prior lockfile has two production audit entries and ten entries in
the full audit. Mammoth 1.12.3, semver 6.3.2 and 7.8.6, and Vite 8.3.8
bring those counts to zero and seven. The DOCX fixture returns identical
paragraphs and locations from both file and buffer inputs across the
Mammoth update. The parser still uses minimatch 10.2.6. Two advisories
now appear on that package. All three 11.0.27 trials reverse the same
two astral filename decisions.
[Audit and parser evidence](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/README.md#dependencies-and-parser-compatibility)

The published desktop workflow passes on macOS and Windows through
`954675e`. A local clean install, build, typechecks, website lint, 361
deterministic tests and 24 compiled adapter checks pass with the new
changes. Native host and model acceptance remain open.
[Published run](https://github.com/TilesOS/othie-ai/actions/runs/49402912343) ·
[Local adapter checks](packages/engine/evaluation/records/2026-12-26/prerequisite-followup/checks/default-latency.json)

## December 26 policy alternatives and permission lists

The alternative comparison freezes the 14 prerequisite probes and 23
controls. It keeps branch-local conditions separate while distributing
shared choices and recognizes some bare plurals. In each mode, complete
and exact positives improve from 20/46 to 46/46 and no-ops from 24/28
to 28/28. Twenty permission cases distinguish approval requirements
from grants, prohibitions and unrelated list items. The permission
comparison improves exact positives from 4/22 to 22/22 and no-ops from
16/18 to 18/18. It passes all 1,836 exact checks, all nine matched pairs
and the 14 prior probes in their original documents.
[Protocol and replay](packages/engine/evaluation/records/2026-12-26/alternative-followup/README.md#frozen-policy-comparisons)

The same author prepared 18 later probes. Prerequisite passes nine,
alternative eleven and permission twelve. The independent permission
question now gets two of three relevant ShARC snippets. The third list
uses a different name for the requested object. None tests a requested
condition. Both comparisons remain evaluation-only.
[Admission decisions](packages/engine/evaluation/records/2026-12-26/alternative-followup/run.json) ·
[Single pairs and groups](packages/engine/evaluation/records/2026-12-26/alternative-followup/checks/sharc-permission.json)

## December 26 competing sources and excerpt recovery

All 15 relevant test snippets lost during grouped admission pass alone.
Of the 21 source pairs that independently reproduce displacement, 20
involve a relevant rival. The group retains only the longest matching
phrase or the most shared terms. Three of the 12 affected questions
were already incomplete with engine excerpts. Scoring unstructured
requests per source restores all nine lost excerpt positives and all
twelve lost rules-only positives, but increases unrelated source
memberships on positive questions from one to 21 with the multiword
filter. Production admission stays unchanged.
[Rivals and removal trials](packages/engine/evaluation/records/2026-12-26/alternative-followup/README.md#competing-sources)

The first packing retry expands a single excerpt from an unrelated
source in 408 synthetic rows and one training question. The final version
requires at least two selected excerpts and an omitted unit from the
same chunk. It tries a contiguous source quotation with one citation,
skips deduplicated chunks and keeps the original selection if either
budget fails. All 289 synthetic reports reproduce. Both question orders
retain every earlier quotation and source, exact citations and the
500-token cap. Rules-only results are unchanged.
[Rejected trial](packages/engine/evaluation/records/2026-12-26/alternative-followup/checks/scope-packing-unguarded.json) ·
[Guarded replay](packages/engine/evaluation/records/2026-12-26/alternative-followup/README.md#excerpt-recovery)

Complete engine excerpts improve from 149 to 152 of 170 positive test
questions and from 165 to 168 of 181 training questions. Dev stays at
59/60. Of 251 required test snippets, 13 never rank, 17 drop out entirely
during packing, five are partial and 216 are complete. The stronger
engine baseline exposes a tenth excerpt loss for grouped selection.
Local build, typechecks, website lint, 375 deterministic tests and
[24 compiled adapter checks](packages/engine/evaluation/records/2026-12-26/alternative-followup/checks/default-latency.json)
pass. The opt-in model test and native-host acceptance remain open.

## Remaining acceptance work

- Resolve the remaining minimatch 10.2.6 development dependency under the TypeScript
  parser with a compatible upstream fix or reviewed migration. The November 4
  advisory revision excludes legacy 3.1.5. The November 23 stable parser
  8.74.0 and canary 8.74.1-alpha.0 both pass 28/30 controls with minimatch
  11.0.9. The November 25 canary 8.74.1-alpha.2 and November 26 canary
  8.74.1-alpha.7 reproduce the same two reversed astral filename admission decisions.
  The December 1 check reproduces both reversals with minimatch 11.0.10
  under both the installed parser and the same canary. The December 13
  comparison with minimatch 11.0.13 also reproduces both reversals under the
  installed, stable, and canary parsers. On December 26 the installed parser,
  stable 8.77.0 and canary 8.77.1-alpha.25 still reverse both decisions with
  minimatch 11.0.27. Version 10.2.6 remains the newest minimatch 10.x release.
  Preserve file-admission behavior or explicitly review the change before
  adopting it. The December 26 full audit retains seven moderate development
  entries. The production audit of the updated lockfile reports zero findings.
  November 7 traces establish level-one-only calls and prior globstar rejection
  on the checked parser path, plus an inactive branch under current website lint;
  these guards refine exposure assessment without clearing the package finding.
- Codex persisted interactive hook-trust acceptance after verified noninteractive
  project-file discovery from root/nested launches; Claude
  interactive workspace trust and desktop UI acceptance beyond the recorded noninteractive
  settings discovery. Shared Claude root settings require a root launch or explicit path;
  the nested-launch discovery failure remains recorded.
- Codex local-model context consumption after the positive-context failure reproduced
  October 23 with complete cited adapter delivery and provider-boundary context. Role
  comparisons narrow the failure to developer-message handling in the installed
  provider/model combination; provider conversion versus model internals remains unresolved.
- Complete native Windows host and logon-startup acceptance. The published
  desktop matrix passes through `954675e`. Verify the December 26 changes
  on both runners after publication.
- A larger benchmark using production-scale repositories, dependency changes and
  additional models. The constrained-tool baseline, seven-case native pilot and
  two-repeat miniature multi-file corpus are recorded, but support no general
  quality/token claim. Both multi-file array no-op failures remain open.
- Compiler classification, relevance, linked evidence, and packing: deterministic recovery
  removes model-selector disagreement, and the clarified prompt excludes the observed
  quoted title in fresh runs, while entitlement and assistant-permission classification
  failures are recorded and followed up. The broader boundary corpus still promotes a
  direct assistant instruction in one final repeat and fails generic-subject no-op checks.
  Standard/extended/adversarial fixtures remain fixed; long
  whole-evidence context still fails at 200 tokens. New boundary cases expose generic
  subject-word collisions even with correct classification. Controlled applicability
  trials now measure paired no-op precision and policy recall but fail acceptance.
  Native multi-file tasks also reproduce a `request` identifier/refund-policy collision;
  passing code probes does not close retrieval no-op acceptance.
  The paired query-scope corpus rejects both a global `request` exclusion and simple
  call-argument masking: each improves selected no-ops while losing required policies.
  A next scope candidate must preserve code-expressed policy subjects and opposing
  requirements while distinguishing prose uses of generic policy vocabulary.
  The November 1 vocabulary guard additionally fails implicit policy requests and
  quoted/negated/incidental cues. Preserve the 18 counterexamples and separate
  subset scores; explicit policy keywords alone cannot establish applicability.
  The November 7 local-binding candidate recovers those implicit requests but loses
  three new mixed/numeric/negated policy cases and retains unwanted evidence. Keep
  all 57 cases and separate original, guard and binding-extension scores; local
  operation words and sentence boundaries cannot alone establish policy scope.
  The November 8 clause-binding candidate preserves all preceding positives and
  resolves function/quoted-variable collisions, but new trailing-qualification and
  negation cases still fail, alongside generic-term no-ops. Keep all 74 cases and
  separate original, guard, binding and clause-extension scores; clause boundaries
  and shallow negation/company cues do not establish applicability. Validate any
  further gains independently of the co-developed diagnostic corpus.
  The November 10 qualification candidate recovers all four named clause failures
  and preserves every earlier positive, but generic collisions and new modifier/
  antecedent cases still reject it. Keep all 90 cases and five separate subsets.
  November 11 adds the unwanted-evidence gate on positive tasks while preserving
  all 2,520 prior rows and historical scores: qualified bindings pass only 40/98
  positive exact checks despite 94/98 recall, with 56/98 positives containing
  additional sources and 114/192 source memberships relevant. Use the source/task
  decomposition to investigate generic collisions while preserving every
  historical case, qualifier, opposing requirement and new precision gate.
  November 12 freezes eight new documents and 30 transfer tasks before execution;
  qualified bindings pass only 30/34 recall and 4/34 positive exact checks per
  mode, with 16/26 no-ops. All seven strategies fail this transfer corpus, and
  all 2,520 historical rows remain unchanged. Address generic scaffolding and
  meta-document disclaimers without excluding real negative rules or generic
  subjects. Keep both records fixed; future tuning needs further separately
  authored cases and independent human review.
  November 14 adds 1,296 retrieval probes and sentence-level overlap traces while
  preserving all 3,360 baseline rows and scores. They isolate generic query-word
  and meta-document disclaimer paths without changing a strategy. Uniform
  removal of subject/default terms trades recall for selected precision gains;
  scaffold-only removals improve known cases but still fail overall acceptance.
  November 18 compares assertion-only admission and contextual subject changes.
  The combined candidate improves exact evidence and no-op scores on both
  corpora and recovers immediate trailing qualifications. Distant antecedents,
  shared-subject collisions and local false positives still reject it. Preserve
  every earlier gate and the two frozen corpora while resolving those failures
  and checking independently authored cases.
  November 21 recovers the measured distant antecedents and suppresses selected
  shared-term collisions. Nine matched pairs show the remaining failures arise
  before packing. The focused strategy produces identical evidence sets on six
  of the eight pairs that require different evidence. Evaluate active policy
  requests at the clause level, including requests that introduce a second
  policy, quotes and local mentions, and references that need clarification.
  November 22 shows that separating clause requests improves no-ops and resolves
  selected antecedents but misses an implicit replacement. Its term-subset
  filter can remove a required source from a compound request or suppress one
  side of a conflict. Next evaluate subject-to-request binding for coordinated
  and implicit requests and distinguish a statement of policy from an index
  mention. Preserve all five frozen corpora, explicit no-op and positive exact
  gates, genuine negative rules, and opposing standards. Independently authored
  cases and judgment are required before production adoption.
  November 23 adds a sixth frozen corpus and recovers the measured implicit
  replacement and compound-request recall gaps. The next scope comparison
  should distinguish the subject of a policy statement from its trigger or
  exception and test selection of one standard or one policy position within
  a shared subject. Preserve evidence for requests that explicitly compare
  opposing standards. Include the index-use no-op wording in independent
  review and keep all six corpora and prior failure records fixed.
  November 24 passes all nine matched pairs and resolves the measured
  standard-selection and index-entry gaps. It exposes a recall loss when a
  compound request's second action has different inflection in the source,
  plus a false positive from broad obligation matching. Next test whether each
  requested action and object align with the same assertion. Preserve all
  seven corpora, including explicit conditional requests, genuine negative
  rules, and named and unnamed comparisons of opposing standards. Independent
  judgments and native latency remain prerequisites for production adoption.
  November 25 aligns each recognized action and object and passes all gates
  on the eight frozen corpora. The follow-up probes show that one governing
  phrase can contain multiple relevant actions, that near-equivalent verbs
  can lose applicable evidence, and that matching an action and object alone
  does not select the governing condition. Preserve the five probes. Extend
  the next comparison to coordinated predicates, paraphrased actions, and
  same-action rules with different triggers while retaining the exact-source,
  recall and no-op gates. Use independently authored cases and judgments to
  assess transfer, and measure native latency before production adoption.
  November 26 passes all nine corpora and preserves the five November 25
  judgments. Keep the seven later probes and their results. Next compare
  recognition of coordinated active and passive verbs beyond a fixed list,
  distinguish a contradicted trigger from an unconfirmed paraphrase, and
  evaluate verb equivalence together with the governing trigger. Preserve
  unqualified requests that need both rules and explicit comparisons of
  opposing positions. Independent judgments and native latency remain open.
  November 27 freezes the seven predicate probes and passes all of them
  alongside all nine matched pairs. Strict trigger confirmation loses three
  older positives with event shorthand or an antecedent in a nearby sentence.
  Preserve these regressions and all eight later probes. Next test whether
  a trigger can be scoped to each coordinated action and resolved against
  earlier event mentions within the same source. Score comma-separated and
  irregular passive verbs, active conjuncts with bare objects, and policies
  that share one trigger while adding another. Keep genuine incompatibilities,
  unqualified requests, and comparisons as controls. Independent judgments
  and native latency remain prerequisites for production adoption.
  The event follow-up passes eleven frozen corpora and all eight trigger
  probes, including the three historical recall regressions. Preserve those
  results and the ten later probes. Test unfamiliar verbs in coordinated
  requests, distinct subjects in passive series, alternative triggers, and
  earlier descriptive event mentions. Keep directional event matching
  precise when a request specifies the action associated with the event.
  Independently authored cases and judgments remain necessary before
  production adoption.
  The coordination comparison passes all twelve corpora and all ten event
  probes. Freeze its twelve later probes and preserve the results for both
  arms. Compare coordination that can identify a new verb in a source
  conjunct with separate passive subjects that include modifiers. Test
  shared condition markers, a fronted “either,” and explicit event objects
  in locative and nominal descriptions. Keep the conjunctive-condition and
  incompatible-event controls. Seek independently authored cases and
  judgments before choosing a production approach and measuring native latency.
  The composition comparison passes all 13 corpora and all 12 coordination
  probes. Freeze its 13 later probes. Compare passive subject parsing that
  keeps adjectival participles within the subject, event nouns with trailing
  object phrases, and shared condition markers across conjunctive and
  disjunctive event phrases. Check that a trailing prerequisite governs
  both alternatives where the sentence requires it.
  The ShARC replay identifies a distinct failure on natural questions
  that fall through to lexical overlap. Measure changes to that fallback
  on independent questions with overlapping irrelevant sources. Retain
  ShARC as a fixed comparison and use separately authored policy requests
  with structured action judgments to check coordination transfer.
  The event condition comparison passes 14 frozen corpora and the 13
  composition probes. Freeze its 10 later probes. Test noun and event roles
  within shared-marker lists, prerequisites on alternatives that omit
  “either,” and multiple conditions on a shared prerequisite. Preserve
  examples where each branch has its own prerequisite. Two-term and
  frequency filters on ShARC improve rejection while losing relevant
  snippets. Compare an admission rule that uses a question's subject in
  context and preserves recall on the fixed dev and test splits.
  Preserve all 17 corpora and freeze the 18 later alternative and
  permission probes. Compare plural subjects with modifiers and ambiguous
  equipment names against events with modified objects. Check alternative
  approval wording, wrapped list objects and nouns inside descriptive
  complements. Keep the unmatched permission snippet, heading-only
  controls and separate grant and prohibition judgments. Independent
  action and condition judgments remain open.
  Keep single-pair and grouped ShARC replays separate. Test whether
  multiple relevant sources can survive stronger phrase matches without
  reintroducing unrelated sources. Preserve the original nine excerpt
  and twelve rule losses, the tenth excerpt loss after packing recovery,
  and the per-source precision regression. Distinguish the 13 test
  snippets with no lexical overlap from complete and partial omissions
  after ranking. Check recovery on overlapping chunks, mixed rules and
  references, and larger inputs under time and size limits. Preserve
  the single-hit expansion failures, timing-question regression, original
  quotation failures, source order and 500-token gate.
  Source-revision overfetch recovers the three known short-query candidate gaps in the
  fixed fixtures but still fails semantic recall and latency acceptance. Next improve
  semantic scope without trading away qualifiers or opposing requirements, preserve
  separate stable-order and fresh-engine evidence, and enforce end-to-end native-hook
  latency budgets before production use. The startup-inclusive adapter-process baseline
  now passes on a synthetic lexical workload; semantic filtering and native-host overhead
  remain unaccepted. Preserve active quoted policy, genuine assistant-use policies, and all recorded failures.
  Implicit evidence links beyond syntactic qualifications, larger corpora, label entailment,
  embeddings, synthesis, semantic grading, controlled generation settings, and additional
  models remain open.
- Signed desktop installers, guided onboarding, and model artifact distribution. Native
  Windows hardware/session access, signing identities, and reviewed redistributable model
  artifacts are not available as established acceptance inputs in this run.

Post-discovery refreshes and generated navigation hints remain experimental/planned.
The structured brief keeps external facts, navigation hints, and verification checks
empty until verified producers exist. See the [host matrix](integrations/README.md) and
[engine guide](packages/engine/README.md) for the supported boundaries and setup.
