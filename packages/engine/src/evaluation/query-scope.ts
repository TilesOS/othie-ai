import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { configSchema } from "../config.js";
import { packContext } from "../context/packing.js";
import { OthieEngine } from "../engine/service.js";
import { hybridRetrieve } from "../retrieval/hybrid.js";
import { meaningfulTerms } from "../retrieval/terms.js";
import { EXTRACTION_PROMPT_VERSION } from "../rules/extractor.js";
import { selectRules } from "../rules/selection.js";
import { countTokens } from "../tokenizer.js";
import type { ChunkRecord, ContextResult, RuleRecord } from "../types.js";
import { evaluationArguments } from "./arguments.js";
import { applicabilityQualityCases } from "./quality-cases.js";
import { queryScopeScores } from "./query-scope-metrics.js";
import { queryScopeCases, queryScopeDocuments, type QueryScopeCase } from "./query-scope-cases.js";
import { policyGuardCases } from "./policy-guard-cases.js";
import { localBindingCases, localBindingCounterexamples } from "./local-bindings-cases.js";
import { localBindingTerms } from "./local-bindings.js";
import { clauseBindingCases, clauseBindingCounterexamples } from "./clause-bindings-cases.js";
import { clauseBindingTerms } from "./clause-bindings.js";
import { qualifiedBindingCases, qualifiedBindingCounterexamples } from "./qualified-bindings-cases.js";
import { qualifiedBindingTerms } from "./qualified-bindings.js";
import { scopeTransferCases, scopeTransferDocuments } from "./scope-transfer-cases.js";
import { scopeTermInterventions, scopeTermMatches } from "./scope-term-diagnostics.js";
import { assertionSubjectTerms, scopeAssertions } from "./assertion-subject.js";
import { referenceAdmission, referenceTerms } from "./scope-reference.js";
import { scopeReferenceCases, scopeReferenceDocuments } from "./scope-reference-cases.js";
import { scopeContrastCases, scopeContrastDocuments } from "./scope-contrast-cases.js";
import { scopeRequestCases, scopeRequestDocuments } from "./scope-request-cases.js";
import { requestAdmission } from "./scope-request.js";
import { scopeSubjectCases, scopeSubjectDocuments } from "./scope-subject-cases.js";
import { scopePositionCases, scopePositionDocuments } from "./scope-position-cases.js";
import { scopeActionCases, scopeActionDocuments } from "./scope-action-cases.js";
import { scopePredicateCases, scopePredicateDocuments } from "./scope-predicate-cases.js";
import { scopeTriggerCases, scopeTriggerDocuments } from "./scope-trigger-cases.js";
import { scopeEventCases, scopeEventDocuments } from "./scope-event-cases.js";
import { scopeCoordinationCases, scopeCoordinationDocuments } from "./scope-coordination-cases.js";
import { scopeCompositionCases, scopeCompositionDocuments } from "./scope-composition-cases.js";
import { scopeEventConditionCases, scopeEventConditionDocuments } from "./scope-event-condition-cases.js";
import { subjectAdmission } from "./scope-subject.js";

export const queryScopeStrategies = ["lexical", "drop-request", "mask-call-arguments"] as const;
export const policyGuardStrategies = [...queryScopeStrategies, "policy-guarded-arguments"] as const;
export const localBindingStrategies = [...policyGuardStrategies, "local-bindings"] as const;
export const clauseBindingStrategies = [...localBindingStrategies, "clause-bindings"] as const;
export const qualifiedBindingStrategies = [...clauseBindingStrategies, "qualified-bindings"] as const;
export type QueryScopeStrategy = typeof qualifiedBindingStrategies[number];
const assertionStrategies = ["assertion-only", "assertion-subject"] as const;
type AssertionStrategy = typeof assertionStrategies[number];
const referenceStrategies = ["reference-only", "reference-focus"] as const;
type ReferenceStrategy = typeof referenceStrategies[number];
const requestStrategies = ["request-union", "request-specific"] as const;
type RequestStrategy = typeof requestStrategies[number];
const subjectStrategy = "request-subject";
const positionStrategy = "request-position";
const actionStrategy = "request-action";
const predicateStrategy = "request-predicate";
const triggerStrategy = "request-trigger";
const eventStrategy = "request-event";
const coordinationStrategy = "request-coordination";
const compositionStrategy = "request-composition";
const eventConditionStrategy = "request-event-condition";
const standalone = {
  "scope-transfer": { name: "transfer", documents: scopeTransferDocuments, cases: scopeTransferCases },
  "scope-reference": { name: "reference", documents: scopeReferenceDocuments, cases: scopeReferenceCases },
  "scope-contrast": { name: "contrast", documents: scopeContrastDocuments, cases: scopeContrastCases },
  "scope-request": { name: "request", documents: scopeRequestDocuments, cases: scopeRequestCases },
  "scope-subject": { name: "subject", documents: scopeSubjectDocuments, cases: scopeSubjectCases },
  "scope-position": { name: "position", documents: scopePositionDocuments, cases: scopePositionCases },
  "scope-action": { name: "action", documents: scopeActionDocuments, cases: scopeActionCases },
  "scope-predicate": { name: "predicate", documents: scopePredicateDocuments, cases: scopePredicateCases },
  "scope-trigger": { name: "trigger", documents: scopeTriggerDocuments, cases: scopeTriggerCases },
  "scope-event": { name: "event", documents: scopeEventDocuments, cases: scopeEventCases },
  "scope-coordination": { name: "coordination", documents: scopeCoordinationDocuments, cases: scopeCoordinationCases },
  "scope-composition": { name: "composition", documents: scopeCompositionDocuments, cases: scopeCompositionCases },
  "scope-event-condition": { name: "event_condition", documents: scopeEventConditionDocuments, cases: scopeEventConditionCases },
};
const extendedCorpora = ["qualified-bindings", ...Object.keys(standalone)];
const candidates = ["assertion-subject", "scope-reference", "scope-request", "scope-subject", "scope-position", "scope-action", "scope-predicate", "scope-trigger", "scope-event", "scope-coordination", "scope-composition", "scope-event-condition"];

/** Shadow interventions only. None is used by production retrieval. */
export function queryScopeTerms(query: string, strategy: QueryScopeStrategy): string[] {
  if (strategy === "qualified-bindings") return qualifiedBindingTerms(query);
  if (strategy === "clause-bindings") return clauseBindingTerms(query);
  if (strategy === "local-bindings") return localBindingTerms(query);
  if (strategy === "policy-guarded-arguments") {
    // Hypothesis, not an intent classifier: explicit policy vocabulary protects
    // argument subjects. Incidental/quoted/negated cues and implicit requests are
    // deliberately scored in the extension rather than silently assumed safe.
    const policyCue = /\b(?:polic(?:y|ies)|requirements?|company\s+defaults)\b/i.test(query);
    return queryScopeTerms(query, policyCue ? "lexical" : "mask-call-arguments");
  }
  if (strategy === "mask-call-arguments") {
    // Deliberately narrow: simple identifier lists, not a language parser. Keep
    // function names, quoted prose and terms repeated outside the argument list.
    const identifier = "[$_\\p{L}][$_\\p{L}\\p{N}]*";
    query = query.replace(new RegExp(`(${identifier}\\s*\\()\\s*${identifier}(?:\\s*,\\s*${identifier})*\\s*\\)`, "gu"), "$1)");
  }
  const terms = meaningfulTerms(query);
  return strategy === "drop-request" ? terms.filter((term) => term !== "request") : terms;
}

export function scoreQueryScope(scenario: QueryScopeCase, evidence: readonly { source: string; quote: string }[],
  documents: readonly { name: string; text: string }[] = queryScopeDocuments) {
  const actual = [...new Set(evidence.map((item) => basename(item.source)))].sort();
  const missingSources = scenario.sources.filter((source) => !actual.includes(source));
  // Require every original sentence, including exceptions/negation. A filename
  // hit or an isolated number cannot stand in for complete policy evidence.
  const missingSentences = scenario.sources.flatMap((source) => {
    const document = documents.find((item) => item.name === source);
    if (!document) throw new Error("Unknown scope fixture source");
    const quotes = evidence.filter((item) => basename(item.source) === source).map((item) => item.quote);
    return [...new Intl.Segmenter("en", { granularity: "sentence" }).segment(document.text)]
      .map(({ segment }) => segment.trim()).filter((sentence) => !quotes.some((quote) => quote.includes(sentence)))
      .map((sentence) => ({ source, sentence }));
  });
  const additionalSources = actual.filter((source) => !scenario.sources.includes(source));
  const correct = scenario.sources.length === 0 ? evidence.length === 0 : missingSources.length === 0 && missingSentences.length === 0;
  return { actual_sources: actual, missing_sources: missingSources, missing_sentences: missingSentences,
    additional_sources: additionalSources, correct, precise_correct: correct && additionalSources.length === 0 };
}

export function queryScopeOptions(argv: string[]) {
  const args = evaluationArguments(argv, ["out", "repeats", "corpus", "diagnostics", "candidate"], "query scope");
  const out = args.get("out");
  const repeats = Number(args.get("repeats") ?? "2");
  if (!out || !Number.isInteger(repeats) || repeats < 1 || repeats > 5) throw new Error("query scope requires --out and --repeats between 1 and 5");
  const corpus = args.get("corpus") ?? "original";
  if (!["original", "policy-guard", "local-bindings", "clause-bindings", ...extendedCorpora].includes(corpus)) throw new Error(`query scope corpus must be original, policy-guard, local-bindings, clause-bindings, ${extendedCorpora.join(", ")}`);
  const diagnostics = args.get("diagnostics");
  if (diagnostics !== undefined && diagnostics !== "term-ablation") throw new Error("query scope diagnostics must be term-ablation");
  if (diagnostics && corpus !== "qualified-bindings" && corpus !== "scope-transfer") throw new Error("term-ablation requires qualified-bindings or scope-transfer corpus");
  const candidate = args.get("candidate");
  if (candidate !== undefined && !candidates.includes(candidate)) throw new Error(`query scope candidate must be one of: ${candidates.join(", ")}`);
  if (candidate && !extendedCorpora.includes(corpus)) throw new Error(`${candidate} requires one of these corpora: ${extendedCorpora.join(", ")}`);
  return { out: resolve(out), repeats, corpus, diagnostics, candidate };
}

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const evidenceFrom = (result: ContextResult) => [
  ...result.brief.applicable_rules.map((rule) => ({ source: rule.citation.source, quote: rule.citation.quote ?? "" })),
  ...result.brief.permitted_excerpts.map((excerpt) => ({ source: excerpt.citation.source, quote: excerpt.text })),
];
type ScopeResult<Strategy = QueryScopeStrategy> = ReturnType<typeof scoreQueryScope> & {
  id: string; family: string; expected_sources: readonly string[]; repeat: number;
  mode: "excerpts" | "rules_only"; strategy: Strategy; terms: string[]; query: string;
  citations_exact: boolean; cap_passed: boolean; component_wall_ms: number; text: string;
  evidence: ReturnType<typeof evidenceFrom>;
};
type AdmissionResult<Strategy> = ScopeResult<Strategy> & {
  assertions: ReturnType<typeof scopeAssertions>;
  prepack_sources: string[];
};
type ReferenceResult = AdmissionResult<ReferenceStrategy> & {
  carried: string[]; replacement: string | null; focus_terms: string[]; admitted: string[];
};
type RequestResult = AdmissionResult<RequestStrategy> & Pick<ReturnType<typeof requestAdmission>, "clauses" | "admitted">;
type SubjectResult<Strategy> = AdmissionResult<Strategy> & Pick<ReturnType<typeof subjectAdmission>, "clauses" | "admitted">;
type TermDiagnostic = {
  id: string; mode: ScopeResult["mode"]; repeat: number; strategy: "qualified-bindings";
  matches: ReturnType<typeof scopeTermMatches>;
  interventions: Array<ReturnType<typeof scopeTermInterventions>[number] & {
    result: ScopeResult; removed_sources: string[]; added_sources: string[];
  }>;
};

export async function runQueryScope(options: ReturnType<typeof queryScopeOptions>) {
  const fixture = Object.hasOwn(standalone, options.corpus) ? standalone[options.corpus as keyof typeof standalone] : undefined;
  const extended = Boolean(fixture) || options.corpus === "qualified-bindings";
  const compareEventConditions = options.candidate === "scope-event-condition";
  const compareComposition = options.candidate === "scope-composition" || compareEventConditions;
  const compareCoordination = options.candidate === "scope-coordination" || compareComposition;
  const compareEvents = options.candidate === "scope-event" || compareCoordination;
  const compareTriggers = options.candidate === "scope-trigger" || compareEvents;
  const comparePredicates = options.candidate === "scope-predicate" || compareTriggers;
  const compareActions = options.candidate === "scope-action" || comparePredicates;
  const comparePositions = options.candidate === "scope-position" || compareActions;
  const compareSubjects = options.candidate === "scope-subject" || comparePositions;
  const compareRequests = options.candidate === "scope-request" || compareSubjects;
  const compareReferences = options.candidate === "scope-reference" || compareRequests;
  const documents = fixture?.documents ?? queryScopeDocuments;
  const cases = fixture?.cases ?? (options.corpus === "qualified-bindings" ? qualifiedBindingCases : options.corpus === "clause-bindings" ? clauseBindingCases : options.corpus === "local-bindings" ? localBindingCases : options.corpus === "policy-guard" ? policyGuardCases : queryScopeCases);
  const strategies = extended ? qualifiedBindingStrategies : options.corpus === "clause-bindings" ? clauseBindingStrategies : options.corpus === "local-bindings" ? localBindingStrategies : options.corpus === "policy-guard" ? policyGuardStrategies : queryScopeStrategies;
  await mkdir(options.out, { recursive: false, mode: 0o700 });
  const save = (name: string, data: unknown) => writeFile(join(options.out, name), JSON.stringify(data, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  const artifactNames = ["query-scope.js", "query-scope-metrics.js", "query-scope-cases.js", "policy-guard-cases.js", "../retrieval/terms.js", "../storage/manifest.js", "../retrieval/hybrid.js", "../rules/selection.js", "../context/compiler.js", "../context/packing.js"];
  if (options.corpus === "local-bindings" || options.corpus === "clause-bindings" || extended) artifactNames.push("local-bindings.js", "local-bindings-cases.js");
  if (options.corpus === "clause-bindings" || extended) artifactNames.push("clause-bindings.js", "clause-bindings-cases.js");
  if (extended) artifactNames.push("qualified-bindings.js", "qualified-bindings-cases.js");
  if (fixture) artifactNames.push(`${options.corpus}-cases.js`);
  if (compareReferences) artifactNames.push("scope-reference.js");
  if (compareRequests) artifactNames.push("scope-request.js");
  if (compareSubjects) artifactNames.push("scope-subject.js");
  if (compareSubjects) artifactNames.push("scope-position.js");
  if (compareActions) artifactNames.push("scope-action.js");
  if (compareEvents) artifactNames.push("scope-event.js");
  if (options.diagnostics || options.candidate) artifactNames.push("scope-term-diagnostics.js");
  if (options.candidate) artifactNames.push("assertion-subject.js");
  const artifacts = Object.fromEntries(await Promise.all(artifactNames.map(async (name) => [name, hash(await readFile(new URL(name, import.meta.url), "utf8"))])));
  await save("protocol.json", { protocol: "query-scope-shadow-v3", corpus: options.corpus, recorded_at: new Date().toISOString(),
    synthetic_only: true, node: process.version, platform: process.platform, repeats: options.repeats,
    strategies, documents, cases,
    ...(options.candidate ? { candidate: { protocol: "scope-assertion-subject-v1", strategies: assertionStrategies,
      output: "assertion-candidates.json", intervention: "After baselines, admit only sources with term overlap outside recognized scope disclaimers before packing original evidence. Assertion-only uses qualified-binding terms; assertion-subject also rewrites explicit scaffold and qualification constructions.",
      limitations: "Source admission on seeded whole-document fixtures; exact lexical overlap and a narrow disclaimer pattern do not establish applicability. Rule ordering uses the unchanged selector before filtering. Candidate component times do not measure native-hook latency." } } : {}),
    ...(compareReferences ? { reference_candidate: { protocol: "scope-reference-v1", strategies: referenceStrategies,
      output: "reference-candidates.json", intervention: "Compare bounded local-call antecedent and local-clause rewriting, with and without additional explicit scope and one-term overlap admission rules. Keep original evidence for admitted sources.",
      limitations: "Narrow query syntax and exact term overlap on seeded documents. A corroborating overlap may hide an independently requested source. Reference resolution and independent applicability remain unestablished." } } : {}),
    ...(compareRequests ? { request_candidate: { protocol: "scope-request-v1", strategies: requestStrategies,
      output: "request-candidates.json", intervention: "Admit sources independently within each detected request, then pack their union. Compare with removing strict subsets of another source's term overlap inside the same clause.",
      limitations: "Heuristic segmentation, local and authority cues, bounded call references, and lexical source matching. Candidate scores use independent recall, exact evidence, and no-op gates. CLI exit remains based on the frozen baselines." } } : {}),
    ...(compareSubjects ? { subject_candidate: { protocol: "scope-subject-v1", strategy: subjectStrategy,
      output: "subject-candidates.json", intervention: "Resolve bounded implicit replacements, exclude descriptive index sentences from admission, and align coordinated subjects to asserted text independently.",
      limitations: "Ordered word overlap and narrow scope and coordination patterns. Sentence matches do not establish entailment. Evidence packing and baseline exit status are unchanged." } } : {}),
    ...(comparePositions ? { position_candidate: { protocol: "scope-position-v1", strategy: positionStrategy,
      output: "position-candidates.json", intervention: "Compare named standards, requested obligations, prohibitions and permissions, primary assertions and conditional mentions, and descriptive directory requests.",
      limitations: "Recognized English constructions and lexical overlap. The evaluator scores original source evidence through the shared packer." } } : {}),
    ...(compareActions ? { action_candidate: { protocol: "scope-action-v1", strategy: actionStrategy,
      output: "action-candidates.json", intervention: "Bind each recognized request action and object to the same policy assertion before selecting original source evidence.",
      limitations: "Bounded English request and assertion forms, lexical inflection, and narrow within-source references. Results measure fixture source admission." } } : {}),
    ...(comparePredicates ? { predicate_candidate: { protocol: "scope-predicate-v1", strategy: predicateStrategy,
      output: "predicate-candidates.json", intervention: "Split recognized coordinated source predicates, try bounded verb aliases when direct binding fails, and use explicit trigger overlap to distinguish competing rules.",
      limitations: "Limited English coordination and verb vocabulary, literal trigger phrases, and whole-source evidence. The evaluator measures fixture admission and packing." } } : {}),
    ...(compareTriggers ? { trigger_candidate: { protocol: "scope-trigger-v1", strategy: triggerStrategy,
      output: "trigger-candidates.json", intervention: "Recognize additional active and passive coordination, consider verb aliases alongside literal matches, and require evidence for every recognized trigger.",
      limitations: "Bounded English syntax and lexical trigger equivalence. An unresolved paraphrase can suppress applicable evidence. Explicit policy comparisons retain the prior admission path." } } : {}),
    ...(compareEvents ? { event_candidate: { protocol: "scope-event-v1", strategy: eventStrategy,
      output: "event-candidates.json", intervention: "Associate triggers with individual actions, expand nominal events from earlier source sentences, and preserve explicit opposing conditions.",
      limitations: "Heuristic coordination and bounded event equivalence. Source evidence remains verbatim. Explicit policy comparisons retain the prior admission path." } } : {}),
    ...(compareCoordination ? { coordination_candidate: { protocol: "scope-coordination-v1", strategy: coordinationStrategy,
      output: "coordination-candidates.json", intervention: "Ground unfamiliar conjunct verbs in source assertions, bind separate passive subjects, and compare alternate trigger groups and directional event shorthand.",
      limitations: "Bounded English coordination, descriptive event forms, and lexical equivalence. No independent applicability or native latency acceptance." } } : {}),
    ...(compareComposition ? { composition_candidate: { protocol: "scope-composition-v1", strategy: compositionStrategy,
      output: "composition-candidates.json", intervention: "Ground unfamiliar source conjuncts in requested action-object pairs, resolve passive subjects with modifiers, and compare shared temporal markers and explicit nominal events.",
      limitations: "Bounded English constructions, bare temporal alternatives, and lexical event equivalence. No independent applicability or native latency acceptance." } } : {}),
    ...(compareEventConditions ? { event_condition_candidate: { protocol: "scope-event-condition-v1", strategy: eventConditionStrategy,
      output: "event-condition-candidates.json", intervention: "Resolve participial subject modifiers, postnominal event objects, shared temporal markers, and prerequisites on explicit alternatives.",
      limitations: "Bounded English constructions and lexical event equivalence. Tested on synthetic sources before and after packing." } } : {}),
    ...(options.diagnostics ? { diagnostics: { protocol: "scope-term-ablation-v1", strategy: "qualified-bindings",
      output: "term-diagnostics.json", intervention: "Each document-matching query term alone and with that term removed; all original terms retained otherwise. Exact word matching; no expected labels enter probe generation.",
      limitations: "Descriptive sentence overlaps and fixed-store retrieval interventions, not assertion classification or an applicability strategy. Disclaimers and negative rules remain verbatim. Ranking/packing can affect source changes. Shared engine cache; component times are not comparable latency measurements. Baseline scores and CLI acceptance are unchanged." } } : {}),
    original_case_ids: queryScopeCases.map(({ id }) => id),
    fixture_sha256: hash(JSON.stringify({ documents, cases })), artifacts,
    scoring: { historical_correct: "Complete expected sentences; no-op requires no evidence; exact citations and token cap.",
      precise_correct: "Historical correct plus no additional source basenames.",
      positive_exact: "Positive tasks with precise_correct / all positive tasks; empty positive retrieval fails.",
      positive_source_precision: "Expected source memberships / all retrieved source memberships on positive tasks; each source counted once per task. Raw counts, no 0/0 ratio.",
      acceptance: "Per mode/strategy: all positive recall, positive exact, no-op, citation and token gates must pass; empty subsets are not accepted. CLI requires every row precise_correct." },
    limitations: "Evaluation-only query interventions. Providers disabled. Fresh seeded SQLite/Lance stores per repeat/export mode; not ingestion, model extraction, semantic acceptance, native-host or adapter latency. Excerpts use reference chunks; rules-only uses manually supplied whole-document authoritative rules to isolate scope from extraction/grouping. Positive recall requires every expected sentence. Precision measures fixture source membership, not semantic relevance within an expected document. Case order reverses and strategy order rotates on fresh repeats." });
  const root = await realpath(await mkdtemp(join(tmpdir(), "othie-query-scope-")));
  const results: ScopeResult[] = [];
  const termDiagnostics: TermDiagnostic[] = [];
  const assertionResults: AdmissionResult<AssertionStrategy>[] = [];
  const referenceResults: ReferenceResult[] = [];
  const requestResults: RequestResult[] = [];
  const subjectResults: SubjectResult<typeof subjectStrategy>[] = [];
  const positionResults: SubjectResult<typeof positionStrategy>[] = [];
  const actionResults: SubjectResult<typeof actionStrategy>[] = [];
  const predicateResults: SubjectResult<typeof predicateStrategy>[] = [];
  const triggerResults: SubjectResult<typeof triggerStrategy>[] = [];
  const eventResults: SubjectResult<typeof eventStrategy>[] = [];
  const coordinationResults: SubjectResult<typeof coordinationStrategy>[] = [];
  const compositionResults: SubjectResult<typeof compositionStrategy>[] = [];
  const eventConditionResults: SubjectResult<typeof eventConditionStrategy>[] = [];
  try {
    for (let repeat = 0; repeat < options.repeats; repeat++) for (const mode of ["excerpts", "rules_only"] as const) {
      const data = join(root, `${repeat}-${mode}`), docs = join(data, "docs");
      await mkdir(docs, { recursive: true });
      const config = configSchema.parse({ version: 1, data_dir: data, ingestion: { watch_enabled: false },
        profiles: { company: { sources: [{ root: docs, role: mode === "excerpts" ? "reference" : "authoritative", authority_priority: 80, retrieval_weight: 1, global_rule_documents: [] }],
          permitted_exports: mode === "excerpts" ? "rules_and_excerpts" : "rules_only", providers: { embeddings: [], extraction: [], synthesis: [] },
          token_budget: { enabled: true, max_tokens: 500, tokenizer: "o200k_base" }, safeguards: { max_query_chars: 100_000 } } } });
      const engine = new OthieEngine(config, data);
      try {
        const chunks: ChunkRecord[] = [];
        for (const document of documents) {
          const id = document.name, revision = `${id}-revision`, sourcePath = join(docs, id), contentHash = hash(document.text);
          const role = mode === "excerpts" ? "reference" : "authoritative";
          engine.store.beginReplacement({ documentId: id, revisionId: revision, path: sourcePath, profile: "company", role, authority: 80, weight: 1,
            contentHash, parserVersion: "scope-fixture", chunkerVersion: "scope-fixture", mtimeMs: 1, size: Buffer.byteLength(document.text) });
          const chunk: ChunkRecord = { id: `${id}-chunk`, documentId: id, revisionId: revision, profile: "company", sourcePath, sourceRole: role,
            authorityPriority: 80, retrievalWeight: 1, heading: "", location: "lines 1-1", text: document.text, contentHash, tokenCount: countTokens(document.text, "o200k_base") };
          engine.store.publishReplacement(id, revision, contentHash, [chunk]); chunks.push(chunk);
          if (mode === "rules_only") {
            const model = config.models.compiler;
            const rule: RuleRecord = { id: `${id}-rule`, documentId: id, revisionId: revision, profile: "company", sourcePath,
              text: document.text, quotation: document.text, location: "lines 1-1", authorityPriority: 80, global: false,
              category: "fixture", applicability: "fixture", modelIdentity: `${model.provider}:${model.model}:${model.revision}`, promptVersion: EXTRACTION_PROMPT_VERSION };
            engine.store.replaceRules(id, revision, [rule]);
          }
        }
        await engine.lance.addText(chunks);
        const scoreResponse = <Strategy>(scenario: QueryScopeCase, strategy: Strategy, terms: string[], query: string, start: number, response: ContextResult): ScopeResult<Strategy> => {
          const evidence = evidenceFrom(response);
          const score = scoreQueryScope(scenario, evidence, documents);
          const citationsExact = evidence.every((item) => item.quote.trim().length > 0 && documents.find((document) => document.name === basename(item.source))?.text.includes(item.quote));
          const capPassed = response.status.tokenCount === countTokens(response.text, "o200k_base") && response.status.tokenCount <= 500;
          return { id: scenario.id, family: scenario.family, expected_sources: scenario.sources, repeat, mode, strategy, terms, query,
            ...score, correct: score.correct && citationsExact && capPassed, precise_correct: score.precise_correct && citationsExact && capPassed,
            citations_exact: citationsExact, cap_passed: capPassed,
            component_wall_ms: Math.round((performance.now() - start) * 100) / 100, text: response.text, evidence };
        };
        const evaluate = async (scenario: QueryScopeCase, strategy: QueryScopeStrategy, terms: string[], query: string, start = performance.now()) =>
          scoreResponse(scenario, strategy, terms, query, start, await engine.context("company", { query, max_tokens: 500, surface: "code", phase: "turn_start" }));
        const orderedCases = repeat % 2 ? [...cases].reverse() : cases;
        for (const scenario of orderedCases) for (let offset = 0; offset < strategies.length; offset++) {
          const strategy = strategies[(offset + repeat) % strategies.length]!;
          const start = performance.now();
          const terms = queryScopeTerms(scenario.query, strategy);
          // An all-removed query still exercises the compiler's empty-term path.
          const query = strategy === "lexical" ? scenario.query : terms.join(" ") || "?";
          results.push(await evaluate(scenario, strategy, terms, query, start));
        }
        const evaluateAdmission = async <Strategy extends string>(scenario: QueryScopeCase, strategy: Strategy, start: number, terms: string[], assertions: ReturnType<typeof scopeAssertions>, admittedSources: string[]): Promise<AdmissionResult<Strategy>> => {
          const query = terms.join(" ") || "?";
          const admitted = new Set(admittedSources);
          const profile = config.profiles.company!;
          const retrieval = await hybridRetrieve({ query, profileName: "company", profile, config, store: engine.store, lance: engine.lance, providers: engine.providers });
          const rules = selectRules(engine.store.listRules("company"), query, [])
            .filter((rule) => admitted.has(rule.documentId));
          const excerpts = mode === "excerpts" ? retrieval.hits.map((hit) => hit.chunk).filter((chunk) => admitted.has(chunk.documentId)) : [];
          const prepackSources = [...new Set([...rules, ...excerpts].map((item) => item.documentId))].sort();
          const response = packContext("company", profile, { query, max_tokens: 500, surface: "code", phase: "turn_start" },
            { rules, excerpts, keywordAvailable: retrieval.keywordAvailable, vectorAvailable: retrieval.vectorAvailable },
            !retrieval.vectorAvailable, engine.store.getRevisionCounters());
          return { ...scoreResponse(scenario, strategy, terms, query, start, response), assertions, prepack_sources: prepackSources };
        };
        if (options.candidate) for (const scenario of orderedCases) for (let offset = 0; offset < assertionStrategies.length; offset++) {
          const strategy = assertionStrategies[(offset + repeat) % assertionStrategies.length]!;
          const start = performance.now();
          const terms = strategy === "assertion-only" ? qualifiedBindingTerms(scenario.query) : assertionSubjectTerms(scenario.query);
          const assertions = scopeAssertions(terms, documents);
          const admitted = assertions.filter((source) => source.asserted_terms.length).map((source) => source.source);
          assertionResults.push(await evaluateAdmission(scenario, strategy, start, terms, assertions, admitted));
        }
        if (compareReferences) for (const scenario of orderedCases) for (let offset = 0; offset < referenceStrategies.length; offset++) {
          const strategy = referenceStrategies[(offset + repeat) % referenceStrategies.length]!;
          const start = performance.now();
          const { terms, assertions, admitted, ...trace } = referenceAdmission(scenario.query, documents, strategy === "reference-focus");
          const result = await evaluateAdmission(scenario, strategy, start, terms, assertions, admitted);
          referenceResults.push({ ...result, admitted, ...trace });
        }
        if (compareRequests) for (const scenario of orderedCases) for (let offset = 0; offset < requestStrategies.length; offset++) {
          const strategy = requestStrategies[(offset + repeat) % requestStrategies.length]!;
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = requestAdmission(scenario.query, documents, strategy === "request-specific");
          const result = await evaluateAdmission(scenario, strategy, start, terms, assertions, admitted);
          requestResults.push({ ...result, clauses, admitted });
        }
        if (compareSubjects) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents);
          const result = await evaluateAdmission(scenario, subjectStrategy, start, terms, assertions, admitted);
          subjectResults.push({ ...result, clauses, admitted });
        }
        if (comparePositions) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, true);
          const result = await evaluateAdmission(scenario, positionStrategy, start, terms, assertions, admitted);
          positionResults.push({ ...result, clauses, admitted });
        }
        if (compareActions) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "action");
          const result = await evaluateAdmission(scenario, actionStrategy, start, terms, assertions, admitted);
          actionResults.push({ ...result, clauses, admitted });
        }
        if (comparePredicates) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "predicate");
          const result = await evaluateAdmission(scenario, predicateStrategy, start, terms, assertions, admitted);
          predicateResults.push({ ...result, clauses, admitted });
        }
        if (compareTriggers) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "trigger");
          const result = await evaluateAdmission(scenario, triggerStrategy, start, terms, assertions, admitted);
          triggerResults.push({ ...result, clauses, admitted });
        }
        if (compareEvents) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "event");
          const result = await evaluateAdmission(scenario, eventStrategy, start, terms, assertions, admitted);
          eventResults.push({ ...result, clauses, admitted });
        }
        if (compareCoordination) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "coordination");
          const result = await evaluateAdmission(scenario, coordinationStrategy, start, terms, assertions, admitted);
          coordinationResults.push({ ...result, clauses, admitted });
        }
        if (compareComposition) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "composition");
          const result = await evaluateAdmission(scenario, compositionStrategy, start, terms, assertions, admitted);
          compositionResults.push({ ...result, clauses, admitted });
        }
        if (compareEventConditions) for (const scenario of orderedCases) {
          const start = performance.now();
          const { clauses, terms, assertions, admitted } = subjectAdmission(scenario.query, documents, "event-condition");
          const result = await evaluateAdmission(scenario, eventConditionStrategy, start, terms, assertions, admitted);
          eventConditionResults.push({ ...result, clauses, admitted });
        }
        // Run after all baseline rows so supplementary work cannot warm their compiler cache.
        if (options.diagnostics) for (const scenario of orderedCases) {
          const baseline = results.find((row) => row.id === scenario.id && row.repeat === repeat && row.mode === mode && row.strategy === "qualified-bindings")!;
          const interventions: TermDiagnostic["interventions"] = [];
          for (const probe of scopeTermInterventions(baseline.terms, documents)) {
            const result = await evaluate(scenario, "qualified-bindings", probe.terms, probe.terms.join(" ") || "?");
            interventions.push({ ...probe, result,
              removed_sources: baseline.actual_sources.filter((source) => !result.actual_sources.includes(source)),
              added_sources: result.actual_sources.filter((source) => !baseline.actual_sources.includes(source)) });
          }
          termDiagnostics.push({ id: scenario.id, mode, repeat, strategy: "qualified-bindings",
            matches: scopeTermMatches(baseline.terms, documents), interventions });
        }
      } finally { await engine.stop(); }
    }
    const scoresFor = <Strategy extends string>(subset: readonly ScopeResult<Strategy>[], selected: readonly Strategy[]) => ["excerpts", "rules_only"].flatMap((mode) => selected.map((strategy) => {
      const rows = subset.filter((item) => item.mode === mode && item.strategy === strategy);
      return { mode, strategy, ...queryScopeScores(rows) };
    }));
    const baselineScores = (subset: readonly ScopeResult[]) => scoresFor(subset, strategies);
    const scores = baselineScores(results);
    const originalIds = new Set(queryScopeCases.map(({ id }) => id));
    const subsets = fixture ? { [fixture.name]: scores } : { original: baselineScores(results.filter((item) => originalIds.has(item.id))),
      counterexamples: baselineScores(results.filter((item) => !originalIds.has(item.id))) };
    const guardIds = new Set(policyGuardCases.filter(({ id }) => !originalIds.has(id)).map(({ id }) => id));
    const bindingIds = new Set(localBindingCounterexamples.map(({ id }) => id));
    const extensionSubsets = options.corpus === "local-bindings" || options.corpus === "clause-bindings" || options.corpus === "qualified-bindings" ? {
      policy_guard: baselineScores(results.filter((item) => guardIds.has(item.id))),
      local_bindings: baselineScores(results.filter((item) => bindingIds.has(item.id))),
    } : {};
    const clauseIds = new Set(clauseBindingCounterexamples.map(({ id }) => id));
    const clauseSubset = options.corpus === "clause-bindings" || options.corpus === "qualified-bindings" ? { clause_bindings: baselineScores(results.filter((item) => clauseIds.has(item.id))) } : {};
    const qualifiedIds = new Set(qualifiedBindingCounterexamples.map(({ id }) => id));
    const qualifiedSubset = options.corpus === "qualified-bindings" ? { qualified_bindings: baselineScores(results.filter((item) => qualifiedIds.has(item.id))) } : {};
    const unchanged = strategies.map((strategy) => ({ strategy, total: applicabilityQualityCases.length,
      unchanged: applicabilityQualityCases.filter((scenario) => JSON.stringify(queryScopeTerms(scenario.query, strategy)) === JSON.stringify(meaningfulTerms(scenario.query))).length }));
    await save("results.json", results);
    const summary = { completed: true, results: "results.json", scores, subsets, ...extensionSubsets, ...clauseSubset, ...qualifiedSubset, previous_applicability_query_terms: unchanged,
      all_correct: results.every((item) => item.correct), all_precise_correct: results.every((item) => item.precise_correct), rows: results.length };
    await save("summary.json", summary);
    if (options.diagnostics) await save("term-diagnostics.json", { protocol: "scope-term-ablation-v1", cases: termDiagnostics,
      probe_count: termDiagnostics.reduce((total, row) => total + row.interventions.length, 0) });
    if (options.candidate) {
      const groups = fixture ? { [fixture.name]: new Set(cases.map(({ id }) => id)) } : {
        original: originalIds, policy_guard: guardIds, local_bindings: bindingIds,
        clause_bindings: clauseIds, qualified_bindings: qualifiedIds,
      };
      await save("assertion-candidates.json", { protocol: "scope-assertion-subject-v1", rows: assertionResults,
        scores: scoresFor(assertionResults, assertionStrategies),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(assertionResults.filter((row) => ids.has(row.id)), assertionStrategies)])),
        previous_applicability_query_terms: assertionStrategies.map((strategy) => ({ strategy, total: applicabilityQualityCases.length,
          unchanged: applicabilityQualityCases.filter((scenario) => JSON.stringify(strategy === "assertion-only"
            ? qualifiedBindingTerms(scenario.query) : assertionSubjectTerms(scenario.query)) === JSON.stringify(meaningfulTerms(scenario.query))).length })),
      });
      if (compareReferences) await save("reference-candidates.json", { protocol: "scope-reference-v1", rows: referenceResults,
        scores: scoresFor(referenceResults, referenceStrategies),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(referenceResults.filter((row) => ids.has(row.id)), referenceStrategies)])),
        previous_applicability_query_terms: { total: applicabilityQualityCases.length,
          unchanged: applicabilityQualityCases.filter((scenario) => JSON.stringify(referenceTerms(scenario.query).terms) === JSON.stringify(meaningfulTerms(scenario.query))).length },
      });
      if (compareRequests) await save("request-candidates.json", { protocol: "scope-request-v1", rows: requestResults,
        scores: scoresFor(requestResults, requestStrategies),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(requestResults.filter((row) => ids.has(row.id)), requestStrategies)])),
        previous_applicability_query_terms: { total: applicabilityQualityCases.length,
          unchanged: applicabilityQualityCases.filter((scenario) => JSON.stringify(requestAdmission(scenario.query, [], false).terms)
            === JSON.stringify(meaningfulTerms(scenario.query))).length },
      });
      if (compareSubjects) await save("subject-candidates.json", { protocol: "scope-subject-v1", rows: subjectResults,
        scores: scoresFor(subjectResults, [subjectStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(subjectResults.filter((row) => ids.has(row.id)), [subjectStrategy])])),
        previous_applicability_query_terms: { total: applicabilityQualityCases.length,
          unchanged: applicabilityQualityCases.filter((scenario) => JSON.stringify(subjectAdmission(scenario.query, []).terms)
            === JSON.stringify(meaningfulTerms(scenario.query))).length },
      });
      if (comparePositions) await save("position-candidates.json", { protocol: "scope-position-v1", rows: positionResults,
        scores: scoresFor(positionResults, [positionStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(positionResults.filter((row) => ids.has(row.id)), [positionStrategy])])),
      });
      if (compareActions) await save("action-candidates.json", { protocol: "scope-action-v1", rows: actionResults,
        scores: scoresFor(actionResults, [actionStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(actionResults.filter((row) => ids.has(row.id)), [actionStrategy])])),
      });
      if (comparePredicates) await save("predicate-candidates.json", { protocol: "scope-predicate-v1", rows: predicateResults,
        scores: scoresFor(predicateResults, [predicateStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(predicateResults.filter((row) => ids.has(row.id)), [predicateStrategy])])),
      });
      if (compareTriggers) await save("trigger-candidates.json", { protocol: "scope-trigger-v1", rows: triggerResults,
        scores: scoresFor(triggerResults, [triggerStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(triggerResults.filter((row) => ids.has(row.id)), [triggerStrategy])])),
      });
      if (compareEvents) await save("event-candidates.json", { protocol: "scope-event-v1", rows: eventResults,
        scores: scoresFor(eventResults, [eventStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(eventResults.filter((row) => ids.has(row.id)), [eventStrategy])])),
      });
      if (compareCoordination) await save("coordination-candidates.json", { protocol: "scope-coordination-v1", rows: coordinationResults,
        scores: scoresFor(coordinationResults, [coordinationStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(coordinationResults.filter((row) => ids.has(row.id)), [coordinationStrategy])])),
      });
      if (compareComposition) await save("composition-candidates.json", { protocol: "scope-composition-v1", rows: compositionResults,
        scores: scoresFor(compositionResults, [compositionStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(compositionResults.filter((row) => ids.has(row.id)), [compositionStrategy])])),
      });
      if (compareEventConditions) await save("event-condition-candidates.json", { protocol: "scope-event-condition-v1", rows: eventConditionResults,
        scores: scoresFor(eventConditionResults, [eventConditionStrategy]),
        subsets: Object.fromEntries(Object.entries(groups).map(([name, ids]) => [name,
          scoresFor(eventConditionResults.filter((row) => ids.has(row.id)), [eventConditionStrategy])])),
      });
    }
    return summary;
  } catch (error) {
    await save("failure.json", { completed: false, stage: "seed-or-evaluate" });
    throw error;
  } finally { await rm(root, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const options = queryScopeOptions(process.argv.slice(2));
  void runQueryScope(options).then((report) => {
    process.stdout.write(JSON.stringify(report) + "\n");
    if (!report.all_precise_correct) process.exitCode = 1;
  }).catch(() => { process.stderr.write("Query scope evaluation failed; inspect preserved evidence.\n"); process.exitCode = 1; });
}
