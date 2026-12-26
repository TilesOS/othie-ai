/** Keep following exception/qualification sentences attached to the statement they qualify. */
export function isQualificationSentence(sentence: string): boolean {
  return /^(except\b|unless\b|however\b|otherwise\b|only\b|provided\b|subject\s+to\b|this\b|these\b|that\b|those\b|it\b)/i.test(sentence.trim());
}

const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
const softWrap = /(?<=[^\r\n])\r?\n(?![ \t]*(?:[\r\n]|(?:[#*+>•-]+|\d+[.)])\s))/gu;

export function sentenceSpans(text: string) {
  // Fold wrapped prose for segmentation only. Blank lines and list markers
  // keep their boundaries. Matching the UTF-16 length preserves source offsets.
  const view = text.replace(softWrap, (lineBreak) => " ".repeat(lineBreak.length));
  const spans = [];
  for (const { segment, index } of segmenter.segment(view)) {
    const sentence = segment.trim();
    if (!sentence) continue;
    const start = index + segment.indexOf(sentence);
    spans.push({ start, end: start + sentence.length });
  }
  return spans;
}

// Keep offsets into the original text. Blank segments between a statement
// and a qualification belong to the same verbatim quotation.
export function evidenceSpans(text: string) {
  const spans: { start: number; end: number }[] = [];
  for (const { start, end } of sentenceSpans(text)) {
    const previous = spans.at(-1);
    if (previous && isQualificationSentence(text.slice(start, end))) previous.end = end;
    else spans.push({ start, end });
  }
  return spans;
}

export function evidenceUnits(text: string): string[] {
  return evidenceSpans(text).map(({ start, end }) => text.slice(start, end));
}
