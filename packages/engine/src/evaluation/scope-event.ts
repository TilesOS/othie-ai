const marker = /\b(only\s+after|provided\s+that|before|after|if|unless|during|when)\s+/giu;
const conjunction = /,\s*(?:and\s+)?|\s+and\s+/giu;
const leading = new RegExp("^" + marker.source + "[^,]+,\\s*", "iu");
const conditionHead = "^(?:either\\s+)?" + marker.source;
const eitherLeading = new RegExp(conditionHead + "[^,]+,\\s*", "iu");
const conditionStart = new RegExp(conditionHead, "iu");
const positive = /^(?:if|when|provided that)$/u;
const time = /^(?:before|after|during|only after)$/u;
const eventJoin = /\s+(and|or)\s+/u;
const eventHead = /^(\p{L}+)(?:\s|$)/u;
const eventNouns: ReadonlyMap<string, string> = new Map([
  ["calibration", "calibrate"], ["inspection", "inspect"], ["replacement", "replace"],
]);
const eventWords: ReadonlyMap<string, string> = new Map([
  ["check", "inspection"], ["cleanup", "cleaning"],
]);
const irregular: ReadonlyMap<string, string> = new Map([
  ["built", "build"], ["cut", "cut"], ["hung", "hang"], ["kept", "keep"],
  ["laid", "lay"], ["left", "leave"], ["made", "make"], ["read", "read"],
  ["sent", "send"], ["set", "set"], ["written", "write"],
]);

export type EventTrigger = { marker: string; terms: string[]; alternative?: true };
type ConditionScope = "event-condition" | "prerequisite" | "alternative";
export type EventScope = boolean | "composition" | ConditionScope;

export function conditionScope(scope: string | boolean): scope is ConditionScope {
  return scope === "event-condition" || scope === "prerequisite" || scope === "alternative";
}

export function eventVerb(word: string) {
  return irregular.get(word) ?? word;
}

export function eventParticiple(word: string) {
  return /(?:ed|en)$/u.test(word) || irregular.has(word);
}

function startsSharedEvent(phrase: string) {
  const head = eventHead.exec(phrase)?.[1] ?? "";
  return head.endsWith("ing") || eventNouns.has(head);
}

function continuesObject(previous: string, phrase: string, scope: ConditionScope) {
  // In "moving the wrench and sanding block", the determiner can govern
  // both nouns. A fresh determiner in "sanding the block" starts an event.
  if (scope === "event-condition" || !/^\p{L}+ing\s+(?:the|an?|each|both|these|those)\s+/u.test(previous)) return false;
  const object = /^\p{L}+ing\s+(?!(?:the|an?|each|both|these|those)\s)(.+)$/u.exec(phrase)?.[1];
  if (!object) return false;
  if (scope === "prerequisite") return /^\p{L}+$/u.test(object);
  // A bare plural can stand alone as the new event's object ("sealing
  // boxes"). Prefer the noun reading for longer compounds such as
  // "washing machine parts". Both readings can be ambiguous.
  return /^\p{L}+(?:\s+\p{L}+)?$/u.test(object) && !/^\p{L}+s$/u.test(object);
}

function sharedMarkerEvents(body: string, scope: ConditionScope) {
  const [first, ...tail] = body.split(eventJoin);
  const events = [{ event: first!, alternative: false }];
  for (let index = 0; index < tail.length; index += 2) {
    const phrase = tail[index + 1]!;
    const previous = events.at(-1)!;
    if (startsSharedEvent(phrase) && !continuesObject(previous.event, phrase, scope)) {
      events.push({ event: phrase, alternative: tail[index] === "or" });
    } else {
      previous.event += ` ${tail[index]} ${phrase}`;
    }
  }
  return events;
}

function markerPhrases(body: string, condition: string, scope: EventScope) {
  if (time.test(condition)) {
    if (conditionScope(scope)) return sharedMarkerEvents(body, scope);
    if (scope === "composition" && /^\p{L}+ing(?:\s+or\s+\p{L}+ing)+$/u.test(body)) {
      return body.split(/\s+or\s+/u).map((event, offset) => ({ event, alternative: offset > 0 }));
    }
  }
  if ((scope === "prerequisite" || scope === "alternative") && positive.test(condition)) {
    // Only distribute a positive marker across complete clauses. A list of
    // subjects and a negated conjunction each stay together.
    const choices = scope === "alternative" ? body.split(/\s+or\s+/u) : [body];
    const branches = choices.map((choice) => choice.split(/\s+and\s+/u));
    const finiteClause = /^(?:the|an?|each)\s+(?:\p{L}+\s+){1,3}(?:\p{L}+s|are|were|\p{L}+ed)(?:\s|$)/u;
    const pluralClause = /^\p{L}+s\s+(?:\p{L}+|(?:are|were)\s+\p{L}+ed)$/u;
    if (branches.every((branch) => branch.every((clause) => finiteClause.test(clause)
      || (scope === "alternative" && pluralClause.test(clause))))) {
      return branches.flatMap((branch, index) => branch.map((event, offset) => ({ event, alternative: index > 0 && !offset })));
    }
  }
  return [{ event: body, alternative: false }];
}

export function eventTriggers(text: string, coordination: EventScope = false): EventTrigger[] {
  if (coordination === "prerequisite" || coordination === "alternative") {
    // A comma after a temporal choice introduces a shared qualification.
    // Keep conditions inside each alternative local, even with "either".
    const boundary = /,\s*(?=(?:provided\s+that|if|when|unless)\s+)/iu.exec(text);
    if (boundary) {
      const branches = parseTriggers(text.slice(0, boundary.index), coordination);
      if (branches.some(({ marker, alternative }) => alternative && time.test(marker))) {
        return combineTriggers(branches, parseTriggers(text.slice(boundary.index + boundary[0].length), coordination));
      }
    }
  }
  return parseTriggers(text, coordination);
}

function parseTriggers(text: string, coordination: EventScope): EventTrigger[] {
  const markers = [...text.matchAll(marker)];
  const common: EventTrigger[] = [];
  const triggers = markers.flatMap((match, index) => {
    const between = text.slice(match.index + match[0].length, markers[index + 1]?.index);
    const body = between.split(/[,;.!?]/u, 1)[0]!
      .replace(coordination ? /\s+(?:and|or)\s*$/iu : /\s+and\s*$/iu, "");
    const alternative = coordination && /\s+or\s*$/iu.test(text.slice(0, match.index));
    const condition = match[1]!.toLowerCase().replace(/\s+/gu, " ");
    const events = markerPhrases(body.trim().toLowerCase(), condition, coordination);
    const matched = events.flatMap(({ event, alternative: sharedAlternative }, offset) => {
      const terms = event.match(/[\p{L}\p{N}]+/gu)?.filter((word) => !/^(?:a|an|the)$/u.test(word)) ?? [];
      return terms.length ? [{ marker: condition, terms, ...((!offset && alternative) || sharedAlternative ? { alternative: true as const } : {}) }] : [];
    });
    if (coordination === "event-condition" && !time.test(condition) && /\beither\b[^,]+,\s*$/iu.test(text.slice(0, match.index))) {
      common.push(...matched);
      return [];
    }
    return matched;
  });
  if (coordination === "alternative") {
    // In "after X if A or B", B still requires X. Restart at each temporal
    // choice so an earlier branch's time and conditions cannot leak across.
    let temporal: EventTrigger[] = [];
    return eventTriggerGroups(triggers).flatMap((branch) => {
      const first = branch[0];
      if (first?.alternative && positive.test(first.marker) && temporal.length) {
        return [...temporal, ...branch].map(({ marker, terms }, index) =>
          ({ marker, terms, ...(!index ? { alternative: true as const } : {}) }));
      }
      temporal = branch.filter(({ marker }) => time.test(marker));
      return branch;
    });
  }
  return combineTriggers(triggers, common);
}

export function eventLead(text: string, coordination: EventScope = false) {
  const prefix = (typeof coordination === "string" ? eitherLeading : leading).exec(text)?.[0] ?? "";
  return { body: text.slice(prefix.length), fronted: eventTriggers(prefix, coordination) };
}

export function eventTriggerGroups(triggers: readonly EventTrigger[]) {
  const groups: EventTrigger[][] = [[]];
  for (const trigger of triggers) {
    if (trigger.alternative && groups.at(-1)!.length) groups.push([]);
    groups.at(-1)!.push(trigger);
  }
  return groups;
}

function combineTriggers(fronted: EventTrigger[], local: EventTrigger[]) {
  if (!fronted.length || !local.length) return [...fronted, ...local];
  return eventTriggerGroups(fronted).flatMap((lead, leadIndex) => eventTriggerGroups(local).flatMap((conditions, index) =>
    [...lead, ...conditions].map(({ marker, terms }, offset) => ({
      marker, terms, ...(!offset && (leadIndex || index) ? { alternative: true as const } : {}),
    }))));
}

export function eventPredicates(body: string, fronted: EventTrigger[], startsAction: (phrase: string) => boolean,
  coordination: EventScope = false) {
  const parts = [];
  let start = 0;
  for (const boundary of body.matchAll(conjunction)) {
    const next = boundary.index + boundary[0].length;
    const rest = body.slice(next);
    if ((typeof coordination === "string" && conditionStart.test(rest)) || !startsAction(rest)) continue;
    if (conditionScope(coordination) && boundary[0].trim().toLowerCase() === "and"
      && startsSharedEvent(rest.toLowerCase())) {
      const previous = eventTriggers(body.slice(start, boundary.index), coordination).at(-1);
      if (previous && time.test(previous.marker)) continue;
    }
    parts.push(body.slice(start, boundary.index).trim());
    start = next;
  }
  parts.push(body.slice(start).trim());
  const local = parts.map((phrase) => eventTriggers(phrase, coordination));
  // A trailing condition can govern the entire coordinated series. An
  // earlier explicit condition takes precedence for its own action.
  const shared = local.at(-1)!;
  return parts.map((phrase, index) => {
    const own = local[index]!.length ? local[index]! : shared;
    return { phrase: phrase.replace(/^(?:then|to|be)\s+/iu, ""),
      triggers: coordination ? combineTriggers(fronted, own) : [...fronted, ...own] };
  });
}

export function eventNoun(trigger: EventTrigger) {
  return trigger.terms.length === 1 ? eventNouns.get(trigger.terms[0]!) : undefined;
}

export function explicitNominalEvent(terms: readonly string[], postnominal = false) {
  const leadingVerb = postnominal && terms[1] === "of" && terms.length > 2 ? eventNouns.get(terms[0]!) : undefined;
  if (leadingVerb) return [leadingVerb, ...terms.slice(2)];
  const verb = terms.length > 1 ? eventNouns.get(terms.at(-1)!) : undefined;
  return verb ? [verb, ...terms.slice(0, -1)] : terms;
}

function normalizedEvent(terms: readonly string[]) {
  if (terms.join(" ") === "clean up") return "cleaning";
  return terms.map((word) => eventWords.get(word) ?? word).join(" ");
}

export function eventTriggerStatus(
  requested: readonly EventTrigger[], asserted: readonly EventTrigger[],
  sameEvent: (left: readonly string[], right: readonly string[]) => boolean,
  directional = false,
) {
  const same = (left: EventTrigger, right: EventTrigger) => {
    const wanted = normalizedEvent(left.terms);
    const found = normalizedEvent(right.terms);
    return wanted === found || (wanted === "maintenance" && found === "calling maintenance")
      || (!directional && wanted === "calling maintenance" && found === "maintenance")
      || sameEvent(left.terms, right.terms);
  };
  const contradictory = (request: EventTrigger, assertion: EventTrigger) => {
    const { marker: wanted } = request, { marker: found } = assertion;
    const opposite = (positive.test(wanted) && found === "unless") || (wanted === "unless" && positive.test(found));
    const differentTime = time.test(wanted) && time.test(found) && wanted !== found
      && !(wanted.endsWith("after") && found.endsWith("after"));
    return (opposite || differentTime) && same(request, assertion);
  };
  const confirms = (request: EventTrigger, assertion: EventTrigger) => {
    const { marker: wanted } = request, { marker: found } = assertion;
    if (wanted === "during" && positive.test(found) && assertion.terms.at(-1) === "repeats") {
      // A repeated event is a narrower case of the requested event. Keep
      // the source qualification in the returned evidence.
      return same(request, { ...assertion, terms: assertion.terms.slice(0, -1) });
    }
    return (wanted === found || (positive.test(wanted) && positive.test(found))
      || (wanted === "after" && found === "only after")) && same(request, assertion);
  };
  if (requested.every((request) => asserted.some((assertion) => confirms(request, assertion)))) return "matched";
  return requested.some((request) => asserted.some((assertion) => contradictory(request, assertion)))
    ? "contradicted" : "unconfirmed";
}
