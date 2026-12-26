import { meaningfulTerms } from "../retrieval/terms.js";
import { conditionScope, eventLead, eventNoun, eventParticiple, eventPredicates, eventTriggerGroups, eventTriggers, eventTriggerStatus, eventVerb, explicitNominalEvent, type EventScope } from "./scope-event.js";
import { positionRequest, positionSentence } from "./scope-position.js";
import { maskQuotedRequestText } from "./scope-request.js";

const actionCue = /\b(?:obligations?|requirements?|permissions?)\s+(to|for)\s+|\b(?:prohibitions?|bans?)\s+(on|against)\s+/giu;
const subjectCue = /^(?:explain|apply|enforce|implement)\s+/iu;
const ruleVerb = /\b(must\s+not|shall\s+not|may\s+not|must|shall|may|requires?|prohibits?|forbids?|bans?|permits?|allows?)\s+/iu;
const objectEnd = /\s+(?:before|after|if|unless|during|when|at|with|by|using|according\s+to)\s+|[,;.!?]/iu;
const coordinatedObjectEnd = /\s+(?:(?:either\s+)?(?:only\s+after|provided\s+that|before|after|if|unless|during|when)|at|with|by|using|according\s+to)\s+|[,;.!?]/iu;
const gerund = /ing$/u;
const conditionMarker = /\b(only\s+after|provided\s+that|before|after|if|unless|during|when)\s+/giu;
const leadingTrigger = new RegExp("^" + conditionMarker.source + "[^,]+,\\s*", "iu");
const coordinationVerbs = new Set([
  "archive", "check", "clean", "close", "collect", "confirm", "copy", "discard", "display", "document",
  "inspect", "label", "lock", "log", "notify", "open", "print", "record", "release", "remove", "replace",
  "report", "retain", "review", "seal", "send", "stamp", "store", "submit", "unlock", "verify", "wash",
]);
const verbAliases = [["document", "log", "record"], ["check", "verify"]];
const explicitObject = /^(?:the|a|an|each|every|both|these|those)\s+/iu;
const introducedVerb = /^(?:then|to)\s+/iu;

type Action = { verb: string; object: string[] };
type Sentence = { source: string; text: string; index: number };
type Trigger = { marker: string; terms: string[] };
type CompositionScope = Exclude<EventScope, boolean>;
export type ActionScope = "action" | "predicate" | "trigger" | "event" | "coordination" | CompositionScope | "permission";
const compositionScope = (scope: ActionScope): scope is CompositionScope =>
  scope === "composition" || conditionScope(scope);

function objectWords(text: string) {
  return meaningfulTerms(text).map((word) => word.replace(/ies$/u, "y").replace(/(ss|ch|sh|x|ns)es$/u, "$1").replace(/(?<![su])s$/u, ""));
}

function actionForms(word: string) {
  const stem = /^(.{2,}?)(ing|ed)$/u.exec(word)?.[1];
  if (!stem) return [word];
  const undoubled = stem.replace(/([^aeiou])\1$/u, "$1");
  return [word, stem, `${stem}e`, undoubled, stem.replace(/i$/u, "y")];
}

function actionParts(text: string) {
  const parts = text.toLowerCase().match(/^([\p{L}-]+)(?:\s+(.*))?$/u);
  return { verb: parts?.[1] ?? "", object: objectWords(parts?.[2] ?? "") };
}

function activeConjunct(phrase: string, expectedVerbs: () => readonly string[] = () => [], end = objectEnd,
  matchesBare?: (action: Action) => boolean): boolean {
  const predicate = phrase.replace(introducedVerb, "").split(end, 1)[0]!.trim();
  const { verb, object } = actionParts(predicate);
  if (!verb || explicitObject.test(predicate)) return false;
  const forms = actionForms(verb);
  return introducedVerb.test(phrase) || explicitObject.test(predicate.slice(verb.length).trimStart())
    || forms.some((form) => coordinationVerbs.has(form))
    || (object.length > 0 && (forms.some((form) => expectedVerbs().includes(form)) || Boolean(matchesBare?.({ verb, object }))));
}

function requestedActions(text: string, scoped?: ReturnType<typeof eventLead>, supportedVerbs?: () => readonly string[],
  coordination: EventScope = false, matchesBare?: (action: Action) => boolean) {
  if (scoped) {
    const cue = [...scoped.body.matchAll(actionCue)].at(-1);
    if (cue) {
      const connector = (cue[1] ?? cue[2])?.toLowerCase();
      const body = scoped.body.slice(cue.index + cue[0].length);
      const end = supportedVerbs ? coordinatedObjectEnd : objectEnd;
      const parts = eventPredicates(body, scoped.fronted, (phrase) => activeConjunct(phrase, supportedVerbs, end, matchesBare),
        coordination);
      const actions = parts.map(({ phrase, triggers }) => ({ ...actionParts(phrase.split(end, 1)[0]!.trim()), triggers }));
      const shared = actions.at(-1)!.object;
      const requests = actions.map((action) => ({ ...action, object: action.object.length ? action.object : shared }));
      if (requests.every(({ verb, object }) => object.length && (connector === "to" || gerund.test(verb)))) {
        return { requests, fallback: connector === "for" ? "object" as const : "none" as const };
      }
      return undefined;
    }
  }
  const cue = [...text.matchAll(actionCue)].at(-1);
  const main = text.slice(cue ? cue.index + cue[0].length : 0).split(objectEnd, 1)[0]!.trim();
  const parts = main.split(/\s+and\s+/iu);
  if (cue) {
    const actions = parts.map(actionParts);
    const shared = actions.at(-1)?.object ?? [];
    const requests = actions.map(({ verb, object }) => ({ verb, object: object.length ? object : shared, triggers: undefined }));
    const connector = (cue[1] ?? cue[2])?.toLowerCase();
    if (requests.every(({ verb, object }) => object.length && (connector === "to" || gerund.test(verb)))) {
      return { requests, fallback: connector === "for" ? "object" as const : "none" as const };
    }
    return undefined;
  }
  if (!subjectCue.test(main)) return undefined;
  const requests = parts.map((part) => {
    const phrase = part.replace(subjectCue, "").replace(/\s+(?:exceptions?|requirements?|rules?|obligations?|permissions?)$/iu, "").trim();
    const nominal = /^(.+)\s+(\p{L}+ing)$/iu.exec(phrase);
    return { verb: nominal?.[2]?.toLowerCase() ?? "", object: objectWords(nominal?.[1] ?? ""), triggers: undefined };
  });
  if (requests.every(({ verb, object }) => verb && object.length)) return { requests, fallback: "position" as const };
}

function governedActions(argument: string, expanded: boolean): Action[] {
  const [first, ...rest] = argument.split(/\s+and\s+/iu);
  const phrases = [first!];
  for (const part of rest) {
    const phrase = expanded ? part.replace(introducedVerb, "") : part;
    const { verb } = actionParts(phrase);
    // An explicit object after a word, or "and then"/"and to", can
    // signal another predicate even when the word is outside the verb list.
    const explicitAction = expanded && verb && !explicitObject.test(phrase)
      && (phrase !== part || explicitObject.test(phrase.slice(verb.length).trimStart()));
    if (explicitAction || actionForms(verb).some((form) => coordinationVerbs.has(form))) phrases.push(phrase);
    else phrases[phrases.length - 1] += " and " + part;
  }
  const actions = phrases.map(actionParts);
  const shared = actions.at(-1)!.object;
  return actions.map(({ verb, object }) => ({ verb, object: object.length ? object : shared }));
}

function triggers(text: string): Trigger[] {
  const markers = [...text.matchAll(conditionMarker)];
  return markers.flatMap((match, index) => {
    const textEnd = markers[index + 1]?.index;
    const phrase = text.slice(match.index + match[0].length, textEnd).split(/[,;.!?]/u, 1)[0]!;
    const terms = phrase.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((word) => !/^(?:a|an|the)$/u.test(word)) ?? [];
    return terms.length ? [{ marker: match[1]!.toLowerCase().replace(/\s+/gu, " "), terms }] : [];
  });
}

function sameTrigger(left: Trigger, right: Trigger) {
  return left.marker === right.marker && left.terms.length === right.terms.length
    && left.terms.every((term, index) => term === right.terms[index]);
}

function triggerEvent(terms: readonly string[]) {
  const event = terms.join(" ");
  return /^(?:cleaning|cleanup|clean up)$/u.test(event) ? "cleaning" : event;
}

function sameTriggerEvent(left: readonly string[], right: readonly string[]) {
  if (triggerEvent(left) === triggerEvent(right)) return true;
  const passive = (terms: readonly string[]) => /^(?:is|are)$/u.test(terms.at(-2) ?? "")
    && /ed$/u.test(terms.at(-1) ?? "");
  // Compare a simple present event with the corresponding passive state
  // phrase, keeping the subject and all preceding words fixed.
  const [state, event] = passive(left) ? [left, right] : [right, left];
  if (!passive(state) || state.length < 3 || state.length !== event.length + 1) return false;
  const present = event.at(-1)!;
  if (!present.endsWith("s") || !state.slice(0, -2).every((word, index) => word === event[index])) return false;
  return actionForms(state.at(-1)!).some((form) => `${form}s` === present || `${form}es` === present);
}

function triggerStatus(requested: readonly Trigger[], asserted: readonly Trigger[]) {
  const positiveCondition = /^(?:if|when)$/u;
  const confirmed = requested.every(({ marker, terms }) => asserted.some((trigger) =>
    (trigger.marker === marker || (positiveCondition.test(marker) && positiveCondition.test(trigger.marker)))
    && sameTriggerEvent(trigger.terms, terms)));
  if (confirmed) return "matched";
  const contradicted = requested.some(({ marker, terms }) => asserted.some((trigger) => {
    const timing = /^(?:before|after|during|only after)$/u;
    const oppositeConnectors = (positiveCondition.test(marker) && trigger.marker === "unless") ||
      (marker === "unless" && positiveCondition.test(trigger.marker));
    const differentTime = timing.test(marker) && timing.test(trigger.marker) && marker !== trigger.marker
      && !(marker.endsWith("after") && trigger.marker.endsWith("after"));
    return (oppositeConnectors || differentTime) && sameTriggerEvent(trigger.terms, terms);
  }));
  return contradicted ? "contradicted" : "unconfirmed";
}

function separatePassiveSubject(phrase: string, expectedVerbs?: readonly string[], retainModifiers = false) {
  const words = (" " + phrase).split(coordinatedObjectEnd, 1)[0]!.trim().toLowerCase().split(/\s+/u);
  if (expectedVerbs) {
    const supported = (word: string) => eventParticiple(word) && actionForms(eventVerb(word))
      .some((form) => coordinationVerbs.has(form) || expectedVerbs.includes(form));
    if (!retainModifiers && supported(words[0]!)) return undefined;
    // An adjective may have a participle-like suffix. Prefer an anchored
    // verb after the subject, before any prepositional complement.
    const preposition = words.findIndex((word) => /^(?:in|on|into|from|for)$/u.test(word));
    const index = words.slice(0, preposition < 0 ? undefined : preposition).findIndex((word, offset) => offset > 0 && supported(word));
    if (index > 0) return { subject: words.slice(0, index).join(" "), verb: words[index]! };
  }
  // Require a nominal subject before the elided passive. A participle at
  // the head of a conjunct continues to use the previous subject.
  if (eventParticiple(words[0]!)) return undefined;
  const index = words.findIndex((word, offset) => offset > 0 && eventParticiple(word));
  if (index > 0) return { subject: words.slice(0, index).join(" "), verb: words[index]! };
}

function assertedAction({ text, source, index }: Sentence, scope: ActionScope, expectedVerbs: readonly string[] = [],
  matchesBare?: (action: Action) => boolean) {
  const predicates = scope !== "action";
  const coordination = compositionScope(scope) ? scope : scope === "coordination";
  const scoped = scope === "event" || coordination ? eventLead(text, coordination) : undefined;
  const end = coordination ? coordinatedObjectEnd : objectEnd;
  const assertion = positionSentence(scoped?.body ?? (predicates ? text.replace(leadingTrigger, "") : text));
  const main = scoped?.body ?? assertion.main;
  const marker = ruleVerb.exec(main);
  const { position, standards } = assertion;
  if (!marker || !position) return [];
  const tail = main.slice(marker.index + marker[0].length);
  const predicate = tail.split(end, 1)[0]!.trim();
  const nominalVerb = /^(?:requires?|prohibits?|forbids?|bans?|permits?|allows?)\s/iu.test(marker[0]);
  const complement = nominalVerb ? /^.+?\s+to\s+(.+)$/iu.exec(predicate)?.[1] : undefined;
  const passive = /^be\s+(\p{L}+)(?:\s|$)/iu.exec(predicate);
  const argument = passive ? main.slice(0, marker.index).trim() : complement ?? predicate;
  const ruleContext = { source, text, index, position, standards };
  if (scoped) {
    const body = passive ? tail.replace(/^be\s+/iu, "")
      : complement ? tail.slice(predicate.length - complement.length) : tail;
    const distinctSubject = (phrase: string) => coordination
      ? separatePassiveSubject(phrase, compositionScope(scope) ? expectedVerbs : undefined, conditionScope(scope)) : undefined;
    const parts = eventPredicates(body, scoped.fronted, passive
      ? (phrase) => eventParticiple(/^\p{L}+/u.exec(phrase.replace(/^be\s+/iu, "").toLowerCase())?.[0] ?? "")
        || Boolean(distinctSubject(phrase))
      : (phrase) => activeConjunct(phrase, () => expectedVerbs, end, matchesBare), coordination);
    let subject = argument;
    const actions = parts.map(({ phrase, triggers }) => {
      const parsed = actionParts(phrase.split(end, 1)[0]!.trim());
      const distinct = passive ? distinctSubject(phrase) : undefined;
      if (distinct) subject = distinct.subject;
      const action = passive ? { verb: eventVerb(distinct?.verb ?? parsed.verb), object: objectWords(subject) } : parsed;
      return { ...action, ...ruleContext, triggers, definite: explicitObject.test(passive ? subject : phrase.slice(parsed.verb.length).trimStart()),
        nominalObject: nominalVerb && !complement && !gerund.test(action.verb) ? objectWords(predicate) : [] };
    });
    const shared = actions.at(-1)!.object;
    return actions.map((action) => ({ ...action, object: action.object.length ? action.object : shared }));
  }
  const passiveVerbs = passive && scope === "trigger"
    ? [...predicate.matchAll(/\s+and\s+(?:be\s+)?(\p{L}+(?:ed|en))\b/giu)].map((match) => match[1]!) : [];
  const actions = passive ? [passive[1]!, ...passiveVerbs].map((verb) => ({ verb: verb.toLowerCase(), object: objectWords(argument) }))
    : predicates ? governedActions(argument, scope === "trigger") : [actionParts(argument)];
  return actions.map((action) => ({ ...action, ...ruleContext,
    triggers: predicates ? triggers(text) : [],
    definite: /^the\s/iu.test(argument), nominalObject: nominalVerb && !complement && !gerund.test(action.verb) ? objectWords(predicate) : [] }));
}

function includesPhrase(words: readonly string[], phrase: readonly string[]) {
  return phrase.length > 0 && words.some((_, start) => phrase.every((word, offset) => words[start + offset] === word));
}

// "You need permission to X" imposes a prerequisite. It neither grants X
// nor requires doing X. Only consider these assertions for approval questions.
function permissionRequirements(sentence: Sentence, documents: readonly { name: string; text: string }[]) {
  const introduction = /^you\s+need\s+permission\s+to\s+([\p{L}-]+)(?:\s+(.+)|:)$/iu.exec(sentence.text);
  if (!introduction) return [];
  const verb = introduction[1]!.toLowerCase();
  const requirement = (item: string, text: string) => ({
    ...sentence, text, verb, object: objectWords(item.split(coordinatedObjectEnd, 1)[0]!),
    triggers: eventTriggers(item, "alternative"), position: "obligation" as const,
    standards: [] as string[], definite: false, nominalObject: [] as string[],
  });
  if (introduction[2]) return [requirement(introduction[2], sentence.text)];

  const original = documents.find(({ name }) => name === sentence.source)!.text;
  const start = [...sourceSentences.segment(original)][sentence.index]!.index;
  const tail = original.slice(start);
  const items = [];
  // Bind each bullet independently. Keep the contiguous source span for
  // review, stopping at the first paragraph or new heading after the list.
  for (const line of tail.matchAll(/\r?\n([^\r\n]*)/gu)) {
    if (!line[1]!.trim()) continue;
    const bullet = /^\s*(?:[-*+•]|\d+[.)])\s+(.+)$/u.exec(line[1]!);
    if (!bullet) break;
    items.push(requirement(bullet[1]!, tail.slice(0, line.index + line[0].length).trim()));
  }
  return items;
}

/** Evaluation-only admission for requests whose action and object can be parsed.
 * Match within a single predicate and keep the original whole-source evidence.
 */
export function actionAdmission(text: string, sentences: readonly Sentence[], candidate: ActionScope,
  documents: readonly { name: string; text: string }[]) {
  const scope = candidate === "permission" ? "alternative" : candidate;
  const predicates = scope !== "action";
  const composition = compositionScope(scope);
  const coordination = composition ? scope : scope === "coordination";
  const request = positionRequest(text);
  const unquoted = maskQuotedRequestText(text);
  const scoped = scope === "event" || coordination ? eventLead(unquoted, coordination) : undefined;
  const main = positionSentence(scoped?.body ?? (predicates ? unquoted.replace(leadingTrigger, "") : unquoted)).main;
  let supportedVerbs: string[] | undefined;
  const seeds = composition ? requestedActions(main, scoped, () => [], coordination, () => true)?.requests ?? [] : [];
  // Ground an unfamiliar bare conjunct against the same verb and object in
  // the request and source. A shared word in a list of objects is insufficient.
  const matchesSeed = (action: Action) => seeds.some(({ verb, object }) =>
    actionForms(verb).some((form) => actionForms(action.verb).includes(form)) && includesPhrase(action.object, object));
  const parsed = requestedActions(main, scoped, coordination ? () => supportedVerbs ??= sentences.flatMap((sentence) =>
    assertedAction(sentence, scope, [], composition ? matchesSeed : undefined).flatMap(({ verb }) => actionForms(verb))) : undefined, coordination);
  if (!parsed) return undefined;

  const requestedTriggers = scoped ? eventTriggers(unquoted, coordination) : predicates ? triggers(unquoted) : [];
  const expectedVerbs = scoped ? parsed.requests.flatMap(({ verb }) => actionForms(verb)) : [];
  const approval = candidate === "permission" && /^do\s+i\s+need\s+permission\s+to\s+/iu.test(unquoted);
  const assertions = approval ? sentences.flatMap((sentence) => permissionRequirements(sentence, documents))
    : sentences.flatMap((sentence) => assertedAction(sentence, scope, expectedVerbs));
  const eligible = approval ? assertions : assertions.filter(({ position, standards }) =>
    (!request.positions.length || request.positions.includes(position)) &&
    (!request.standards.length || standards.some((standard) => request.standards.includes(standard))));
  const bindings = parsed.requests.map(({ verb, object, triggers: ownTriggers }) => {
    const forms = actionForms(verb);
    const actionMatches = ({ verb: asserted }: Action) => actionForms(asserted).some((form) => forms.includes(form));
    const aliases = predicates ? verbAliases.find((group) => group.some((form) => forms.includes(form))) : undefined;
    const aliasMatches = ({ verb: asserted }: Action) => actionForms(asserted).some((form) => aliases?.includes(form));
    const bind = (matchesVerb: (action: Action) => boolean) => eligible.filter((assertion) => {
      if (forms.includes("use") && object.every((word, index) => assertion.nominalObject[index] === word)) return true;
      if (!matchesVerb(assertion)) return false;
      if (includesPhrase(assertion.object, object)) return true;
      // A definite short object can refer back to a full object in an earlier
      // assertion of the same action in that source.
      if (!assertion.definite || assertion.object.length !== 1) return false;
      const antecedent = assertions.slice(0, assertions.indexOf(assertion)).reverse().find((earlier) =>
        earlier.source === assertion.source && matchesVerb(earlier) && earlier.object.length > 1 && earlier.object.at(-1) === assertion.object[0]);
      return Boolean(antecedent && includesPhrase(antecedent.object, object));
    });
    const matches = bind(actionMatches);
    const paraphraseMatches = aliases && (scope === "trigger" || scoped || !matches.length) ? bind(aliasMatches) : [];
    const objectMatches = parsed.fallback === "object" && !matches.length && !paraphraseMatches.length
      ? eligible.filter((assertion) => includesPhrase(assertion.object, object)) : [];
    const bound = [...new Set([...matches, ...paraphraseMatches, ...objectMatches])];
    const matchKind = (assertion: typeof bound[number]) => approval ? "permission-requirement" : matches.includes(assertion) ? "action-and-object"
      : paraphraseMatches.includes(assertion) ? "verb-alias-and-object" : "object";
    if (scoped) {
      const requested = ownTriggers ?? requestedTriggers;
      const candidates = bound.map((assertion) => {
        const antecedents = requested.length ? eventAntecedents(assertion, documents, scope) : [];
        const expanded = antecedents.map(({ trigger }) => trigger);
        const status = coordination ? coordinatedTriggerStatus(requested, assertion.triggers, antecedents, coordination)
          : eventTriggerStatus(requested, [...assertion.triggers, ...expanded], sameActionEvent);
        return { source: assertion.source, text: assertion.text, status, triggers: assertion.triggers,
          matched_by: matchKind(assertion), ...(antecedents.length ? {
            antecedents: antecedents.map(({ text, trigger }) => ({ text, trigger })),
          } : {}) };
      });
      const selected = candidates.filter(({ status }) => status === "matched");
      return { verb, object, matched_by: [...new Set(selected.map(({ matched_by }) => matched_by))],
        assertions: selected.map(({ source, text }) => ({ source, text })),
        ...(requested.length ? { requested_triggers: requested, trigger_candidates: candidates } : {}) };
    }
    if (scope === "trigger") {
      const candidates = bound.map((assertion) => ({ source: assertion.source, text: assertion.text,
        status: triggerStatus(requestedTriggers, assertion.triggers), triggers: assertion.triggers, matched_by: matchKind(assertion) }));
      const selected = candidates.filter(({ status }) => status === "matched");
      return { verb, object, matched_by: [...new Set(selected.map(({ matched_by }) => matched_by))],
        assertions: selected.map(({ source, text }) => ({ source, text })),
        ...(requestedTriggers.length ? { requested_triggers: requestedTriggers, trigger_candidates: candidates } : {}) };
    }
    const triggered = requestedTriggers.length ? bound.filter((assertion) => requestedTriggers.every((requested) =>
      assertion.triggers.some((trigger) => sameTrigger(trigger, requested)))) : [];
    const competing = new Set(bound.map(({ source }) => source)).size > 1;
    // A lone candidate remains visible when its trigger wording cannot be confirmed.
    const selected = triggered.length || (requestedTriggers.length && competing) ? triggered : bound;
    return { verb, object, matched_by: objectMatches.length ? "object" : paraphraseMatches.length ? "verb-alias-and-object" : "action-and-object",
      assertions: selected.map(({ source, text }) => ({ source, text })),
      ...(requestedTriggers.length ? { requested_triggers: requestedTriggers,
        trigger_selection: triggered.length ? "matched" : competing ? "unmatched-competing" : "unconfirmed" } : {}) };
  });
  if (parsed.fallback === "position" && !((scope === "trigger" || scoped) && requestedTriggers.length)
    && bindings.some((binding) => !binding.assertions.length)) return undefined;
  return { bindings, admitted: [...new Set(bindings.flatMap((binding) => binding.assertions.map(({ source }) => source)))] };
}

function sameActionEvent(left: readonly string[], right: readonly string[]) {
  if (sameTriggerEvent(left, right)) return true;
  // An expanded nominal event starts with a base verb. A gerund request
  // must identify the full object rather than just a shared word.
  const [base, gerundPhrase] = gerund.test(left[0]!) ? [right, left] : [left, right];
  return gerund.test(gerundPhrase[0]!) && actionForms(gerundPhrase[0]!).includes(base[0]!)
    && objectWords(base.slice(1).join(" ")).join(" ") === objectWords(gerundPhrase.slice(1).join(" ")).join(" ");
}

const sourceSentences = new Intl.Segmenter("en", { granularity: "sentence" });

function coordinatedTriggerStatus(requested: readonly Trigger[], asserted: readonly Trigger[],
  antecedents: ReturnType<typeof eventAntecedents>, coordination: EventScope) {
  const wanted = eventTriggerGroups(requested);
  const found = eventTriggerGroups(asserted);
  const nominal = (terms: readonly string[]) => explicitNominalEvent(terms, conditionScope(coordination));
  const sameEvent = typeof coordination === "string"
    ? (left: readonly string[], right: readonly string[]) => sameActionEvent(nominal(left), nominal(right))
    : sameActionEvent;
  const statuses = wanted.flatMap((request) => found.map((group) => eventTriggerStatus(request, [
    ...group, ...antecedents.filter(({ original }) => group.includes(original)).map(({ trigger }) => trigger),
  ], sameEvent, true)));
  if (statuses.includes("matched")) return "matched";
  return statuses.every((status) => status === "contradicted") ? "contradicted" : "unconfirmed";
}

const descriptiveEvent = /^(.+?)\s+(\p{L}+)\s+(?:takes\s+place|occurs|is\s+performed)\b/iu;
const locativeEvent = /^.+?\s+is\s+where\s+/iu;
const postnominalEvent = /^(?:at\s+[^,]+,\s*)?(\p{L}+)\s+of\s+(.+?)\s+(?:takes\s+place|occurs|is\s+performed)\b/iu;

function eventAntecedents(assertion: ReturnType<typeof assertedAction>[number], documents: readonly { name: string; text: string }[],
  scope: ActionScope) {
  const nominal = assertion.triggers.filter((trigger) => eventNoun(trigger));
  if (!nominal.length || assertion.index === 0) return [];
  const document = documents.find(({ name }) => name === assertion.source);
  if (!document) return [];
  const earlier = [...sourceSentences.segment(document.text)].slice(0, assertion.index).reverse();
  return nominal.flatMap((trigger) => {
    const verb = eventNoun(trigger)!;
    for (const { segment } of earlier) {
      const text = segment.trim();
      const matches = assertedAction({ source: assertion.source, text, index: 0 }, scope, [verb])
        .filter((action) => action.object.length && actionForms(action.verb).includes(verb));
      const eventText = text.replace(locativeEvent, "");
      const described = compositionScope(scope) ? descriptiveEvent.exec(eventText)
        : scope === "coordination" ? descriptiveEvent.exec(text) : undefined;
      const postnominal = conditionScope(scope) ? postnominalEvent.exec(eventText) : undefined;
      const objectForEvent = (match: RegExpExecArray | null | undefined, noun: number, object: number) =>
        match && eventNoun({ marker: trigger.marker, terms: [match[noun]!.toLowerCase()] }) === verb ? objectWords(match[object]!) : [];
      const namedObject = objectForEvent(postnominal, 1, 2);
      const object = matches.length === 1 ? matches[0]!.object
        : namedObject.length ? namedObject : objectForEvent(described, 2, 1);
      if (object.length && matches.length < 2) return [{ text, original: trigger, trigger: { marker: trigger.marker, terms: [verb, ...object] } }];
      if (matches.length > 1) break;
    }
    return [];
  });
}
