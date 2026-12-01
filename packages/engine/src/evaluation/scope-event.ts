const marker = /\b(only\s+after|provided\s+that|before|after|if|unless|during|when)\s+/giu;
const conjunction = /,\s*(?:and\s+)?|\s+and\s+/giu;
const leading = new RegExp("^" + marker.source + "[^,]+,\\s*", "iu");
const conditionHead = "^(?:either\\s+)?" + marker.source;
const eitherLeading = new RegExp(conditionHead + "[^,]+,\\s*", "iu");
const conditionStart = new RegExp(conditionHead, "iu");
const positive = /^(?:if|when|provided that)$/u;
const time = /^(?:before|after|during|only after)$/u;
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
type EventScope = boolean | "composition";

export function eventVerb(word: string) {
  return irregular.get(word) ?? word;
}

export function eventParticiple(word: string) {
  return /(?:ed|en)$/u.test(word) || irregular.has(word);
}

export function eventTriggers(text: string, coordination: EventScope = false): EventTrigger[] {
  const markers = [...text.matchAll(marker)];
  return markers.flatMap((match, index) => {
    const between = text.slice(match.index + match[0].length, markers[index + 1]?.index);
    const body = between.split(/[,;.!?]/u, 1)[0]!
      .replace(coordination ? /\s+(?:and|or)\s*$/iu : /\s+and\s*$/iu, "");
    const alternative = coordination && /\s+or\s*$/iu.test(text.slice(0, match.index));
    const condition = match[1]!.toLowerCase().replace(/\s+/gu, " ");
    const normalized = body.trim().toLowerCase();
    const events = coordination === "composition" && time.test(condition)
      && /^\p{L}+ing(?:\s+or\s+\p{L}+ing)+$/u.test(normalized)
      ? normalized.split(/\s+or\s+/u) : [normalized];
    return events.flatMap((event, offset) => {
      const terms = event.match(/[\p{L}\p{N}]+/gu)?.filter((word) => !/^(?:a|an|the)$/u.test(word)) ?? [];
      return terms.length ? [{ marker: condition, terms, ...(alternative || offset ? { alternative: true as const } : {}) }] : [];
    });
  });
}

export function eventLead(text: string, coordination: EventScope = false) {
  const prefix = (coordination === "composition" ? eitherLeading : leading).exec(text)?.[0] ?? "";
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
    if ((coordination === "composition" && conditionStart.test(rest)) || !startsAction(rest)) continue;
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

export function explicitNominalEvent(terms: readonly string[]) {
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
