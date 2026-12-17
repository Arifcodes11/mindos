import type { MemoryRecord } from "./store";
import { retrieveChunks, tokenize, type ChunkRecord } from "./rag";

/**
 * Answer generation over retrieved chunks (the "augment + generate" half
 * of the RAG pipeline). Extractive by default — works with no AI key.
 * When GEMINI_API_KEY is set, retrieved chunks augment a Gemini prompt,
 * with automatic fallback to the extractive answer on any error.
 */

export interface Citation {
  memoryId: string;
  title: string;
  snippet: string;
  score: number;
}

export interface RagAnswer {
  answer: string;
  citations: Citation[];
  references: MemoryRecord[];
  source: "gemini" | "retrieval";
  retrievedChunks: number;
}

function bestSentences(query: string, text: string, max = 2): string {
  const terms = new Set(tokenize(query));
  const sentences = text
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
  if (sentences.length === 0) return text.slice(0, 280);
  const ranked = sentences
    .map((sentence, index) => {
      const lower = sentence.toLowerCase();
      let hits = 0;
      for (const term of terms) if (lower.includes(term)) hits += 1;
      return { sentence, index, hits };
    })
    .sort((a, b) => b.hits - a.hits || a.index - b.index)
    .slice(0, max)
    .sort((a, b) => a.index - b.index);
  const out = ranked.map((r) => r.sentence).join(" ");
  return out.length > 420 ? `${out.slice(0, 417)}…` : out;
}

async function geminiAnswer(
  query: string,
  context: string,
  history: Array<{ role: string; content: string }>,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const historyText = history
    .slice(-6)
    .map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.content.slice(0, 500)}`)
    .join("\n");
  const prompt = [
    "You are MindOS, a personal second-brain assistant. Answer using ONLY the retrieved memory chunks below.",
    "Cite the memory titles you used in square brackets, e.g. [Java interview prep].",
    "If the chunks don't contain the answer, say so plainly and suggest what to save. Be concise and helpful.",
    historyText ? `\nRecent conversation:\n${historyText}` : "",
    `\nRetrieved chunks:\n${context}`,
    `\nQuestion: ${query}`,
  ].join("\n");
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
        }),
        signal: controller.signal,
      },
    );
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();
    return text ? text : null;
  } catch {
    return null;
  }
}

export async function answerFromMemories(
  query: string,
  memories: MemoryRecord[],
  chunks: ChunkRecord[],
  history: Array<{ role: string; content: string }> = [],
): Promise<RagAnswer> {
  if (memories.length === 0) {
    return {
      answer:
        "You don't have any memories saved yet. Capture your first note, link or file from the Capture view, then ask me about it here.",
      citations: [],
      references: [],
      source: "retrieval",
      retrievedChunks: 0,
    };
  }

  const meta = new Map(memories.map((m) => [m.id, { title: m.title, tags: m.tags }]));
  const byId = new Map(memories.map((m) => [m.id, m]));
  const retrieved = retrieveChunks(query, chunks, meta, 6);

  if (retrieved.length === 0) {
    const recent = memories.slice(0, 5).map((m) => `“${m.title}”`).join(", ");
    return {
      answer: `I couldn't find anything in your memories matching “${query}”. Your most recent memories are: ${recent}. Try keywords from one of those, or capture a new memory about this topic first.`,
      citations: [],
      references: [],
      source: "retrieval",
      retrievedChunks: 0,
    };
  }

  // Group retrieved chunks by memory, keeping the best chunk per memory
  // for citations and up to two chunks per memory for context.
  const perMemory = new Map<string, typeof retrieved>();
  for (const hit of retrieved) {
    const list = perMemory.get(hit.chunk.memoryId) ?? [];
    if (list.length < 2) list.push(hit);
    perMemory.set(hit.chunk.memoryId, list);
  }
  const references = [...perMemory.keys()]
    .map((id) => byId.get(id))
    .filter((m): m is MemoryRecord => Boolean(m));
  const citations: Citation[] = references.map((m) => {
    const best = perMemory.get(m.id)![0];
    return {
      memoryId: m.id,
      title: m.title,
      snippet: bestSentences(query, best.chunk.text, 1),
      score: Math.round(best.score * 100) / 100,
    };
  });

  const context = references
    .map((m) => {
      const texts = perMemory.get(m.id)!.map((h) => h.chunk.text).join("\n");
      return `[${m.title}]\n${texts.slice(0, 1800)}`;
    })
    .join("\n\n");

  const gemini = await geminiAnswer(query, context, history);
  if (gemini) {
    return {
      answer: gemini,
      citations,
      references,
      source: "gemini",
      retrievedChunks: retrieved.length,
    };
  }

  const lines = references.map((m) => {
    const best = perMemory.get(m.id)![0];
    return `• ${m.title}: ${bestSentences(query, best.chunk.text)}`;
  });
  return {
    answer: `Here's what your memories say about “${query}”:\n\n${lines.join("\n\n")}`,
    citations,
    references,
    source: "retrieval",
    retrievedChunks: retrieved.length,
  };
}
