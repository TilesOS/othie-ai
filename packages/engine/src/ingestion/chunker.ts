import { evidenceSpans } from "./sentences.js";
import { createHash } from "node:crypto";
import type { OthieConfig, OthieProfile, OthieSource } from "../config.js";
import { countTokens } from "../tokenizer.js";
import type { ChunkRecord, ParsedSection } from "../types.js";

export function sha256(value: string | Uint8Array): string { return createHash("sha256").update(value).digest("hex"); }

export const CHUNK_FORMAT_VERSION = "source-spans-v1";

export function chunkSections(input: {
  sections: ParsedSection[];
  documentId: string;
  revisionId: string;
  profileName: string;
  profile: OthieProfile;
  source: OthieSource;
  sourcePath: string;
  config: OthieConfig;
}): ChunkRecord[] {
  const tokenizer = input.profile.token_budget.tokenizer;
  const max = input.config.ingestion.chunk_tokens;
  const overlap = Math.min(input.config.ingestion.overlap_tokens, Math.floor(max / 2));
  const result: ChunkRecord[] = [];
  for (const section of input.sections) {
    const heading = section.heading ?? "Document";
    const prefix = `${heading}\n`;
    const spans = evidenceSpans(section.text);
    if (!spans.length) continue;
    const body = (first: number, last: number) => section.text.slice(spans[first]!.start, spans[last]!.end);
    const emit = (first: number, last: number) => {
      const text = prefix + body(first, last);
      const ordinal = result.length;
      result.push({
        id: sha256(`${input.revisionId}:${ordinal}:${text}`), documentId: input.documentId, revisionId: input.revisionId,
        profile: input.profileName, sourcePath: input.sourcePath, sourceRole: input.source.role,
        authorityPriority: input.source.authority_priority, retrievalWeight: input.source.retrieval_weight,
        heading, location: section.location, text, contentHash: sha256(text), tokenCount: countTokens(text, tokenizer),
      });
    };
    let first = 0;
    for (let next = 1; next < spans.length; next++) {
      if (countTokens(prefix + body(first, next), tokenizer) <= max) continue;
      emit(first, next - 1);
      // Keep only whole overlapping units that leave room for the next
      // one. An oversized unit stays intact in a chunk of its own.
      const previous = first;
      first = next;
      while (first > previous && countTokens(body(first - 1, next - 1), tokenizer) <= overlap
        && countTokens(prefix + body(first - 1, next), tokenizer) <= max) {
        first--;
      }
    }
    emit(first, spans.length - 1);
  }
  return result;
}
