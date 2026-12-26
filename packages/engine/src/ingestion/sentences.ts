/** Keep following exception/qualification sentences attached to the statement they qualify. */
export function isQualificationSentence(sentence: string): boolean {
  return /^(except\b|unless\b|however\b|otherwise\b|only\b|provided\b|subject to\b|this\b|these\b|that\b|those\b|it\b)/i.test(sentence.trim());
}

const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

// Keep offsets into the original text. Blank segments between a statement
// and a qualification belong to the same verbatim quotation.
export function evidenceSpans(text: string) {
  const spans: { start: number; end: number }[] = [];
  for (const { segment, index } of segmenter.segment(text)) {
    const sentence = segment.trim();
    if (!sentence) continue;
    const start = index + segment.indexOf(sentence);
    const end = start + sentence.length;
    const previous = spans.at(-1);
    if (previous && isQualificationSentence(sentence)) previous.end = end;
    else spans.push({ start, end });
  }
  return spans;
}

export function evidenceUnits(text: string): string[] {
  return evidenceSpans(text).map(({ start, end }) => text.slice(start, end));
}
