/**
 * Self-contained RAG pipeline for MindOS (free-tier, no external AI keys).
 *
 * Pipeline: memory -> chunk (sentence-aware, overlapping) -> embed
 * (TF-IDF sparse vectors stored in Postgres) -> retrieve top-k chunks by
 * cosine similarity -> augment prompt/context -> generate answer
 * (extractive by default, Gemini when GEMINI_API_KEY is set).
 *
 * The shape mirrors a Mistral + Pinecone stack: swap `embedTerms` /
 * `retrieveChunks` for a hosted embedding model + vector DB and the rest
 * of the pipeline is unchanged.
 */

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is",
  "are", "was", "were", "be", "been", "i", "me", "my", "we", "you", "your",
  "what", "when", "where", "who", "why", "how", "do", "does", "did", "can",
  "could", "should", "would", "about", "tell", "know", "any", "have", "has",
  "had", "this", "that", "it", "its", "at", "by", "from", "as", "if", "so",
  "please", "give", "show", "list", "summarize", "summary", "explain",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

/** Sentence-aware chunking with overlap, ~600 chars per chunk. */
export function chunkText(text: string, size = 600, overlap = 90): string[] {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (!clean) return [];
  if (clean.length <= size) return [clean];

  const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const units: string[] = [];
  for (const para of paragraphs.length ? paragraphs : [clean]) {
    if (para.length <= size) {
      units.push(para);
    } else {
      const sentences = para.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/);
      let buf = "";
      for (const sentence of sentences) {
        if (buf && buf.length + sentence.length + 1 > size) {
          units.push(buf.trim());
          buf = sentence;
        } else {
          buf = buf ? `${buf} ${sentence}` : sentence;
        }
        while (buf.length > size) {
          units.push(buf.slice(0, size).trim());
          buf = buf.slice(size - overlap);
        }
      }
      if (buf.trim()) units.push(buf.trim());
    }
  }

  // Merge small neighbouring units up to the target size.
  const chunks: string[] = [];
  let current = "";
  for (const unit of units) {
    if (current && current.length + unit.length + 2 > size) {
      chunks.push(current.trim());
      // Overlap tail, trimmed to a word boundary so chunks never start
      // mid-word.
      let tail = current.slice(-overlap);
      const firstSpace = tail.indexOf(" ");
      if (firstSpace > 0) tail = tail.slice(firstSpace + 1);
      current = `${tail} ${unit}`;
    } else {
      current = current ? `${current}\n\n${unit}` : unit;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter(Boolean);
}

/** Sparse TF embedding: term -> normalised term frequency. */
export function embedTerms(text: string): Record<string, number> {
  const terms = tokenize(text);
  const counts: Record<string, number> = {};
  for (const term of terms) counts[term] = (counts[term] ?? 0) + 1;
  const total = Math.max(terms.length, 1);
  for (const term of Object.keys(counts)) {
    counts[term] = Math.round((counts[term] / total) * 10000) / 10000;
  }
  return counts;
}

export interface ChunkRecord {
  id: string;
  memoryId: string;
  userId: string;
  index: number;
  text: string;
  terms: Record<string, number>;
}

export interface RetrievedChunk {
  chunk: ChunkRecord;
  score: number;
}

/**
 * TF-IDF cosine retrieval over the user's chunks (top-k), with a small
 * boost when query terms appear in the parent memory's title/tags.
 */
export function retrieveChunks(
  query: string,
  chunks: ChunkRecord[],
  memoryMeta: Map<string, { title: string; tags: string[] }>,
  k = 6,
): RetrievedChunk[] {
  const queryTerms = [...new Set(tokenize(query))];
  if (queryTerms.length === 0 || chunks.length === 0) return [];

  // Inverse document frequency across this user's chunk corpus.
  const df = new Map<string, number>();
  for (const chunk of chunks) {
    for (const term of Object.keys(chunk.terms)) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }
  const idf = (term: string) =>
    Math.log((chunks.length + 1) / ((df.get(term) ?? 0) + 1)) + 1;

  const queryVector = new Map<string, number>();
  for (const term of queryTerms) queryVector.set(term, idf(term));
  const queryNorm = Math.sqrt(
    [...queryVector.values()].reduce((sum, v) => sum + v * v, 0),
  );
  if (queryNorm === 0) return [];

  const scored: RetrievedChunk[] = [];
  for (const chunk of chunks) {
    let dot = 0;
    let chunkNormSq = 0;
    for (const [term, tf] of Object.entries(chunk.terms)) {
      const weighted = tf * idf(term);
      chunkNormSq += weighted * weighted;
      const q = queryVector.get(term);
      if (q) dot += q * weighted;
    }
    if (dot === 0 || chunkNormSq === 0) continue;
    let score = dot / (queryNorm * Math.sqrt(chunkNormSq));

    const meta = memoryMeta.get(chunk.memoryId);
    if (meta) {
      const title = meta.title.toLowerCase();
      const tags = meta.tags.join(" ").toLowerCase();
      for (const term of queryTerms) {
        if (title.includes(term)) score += 0.08;
        if (tags.includes(term)) score += 0.05;
      }
    }
    scored.push({ chunk, score });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, k);
}
