import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore, toPublicMemory } from "@/lib/server/store";
import { answerFromMemories } from "@/lib/server/ai";
import { badRequest, getSessionUser, serverError, unauthorized } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  query: z.string().trim().min(1, "Please enter a search query.").max(500),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const limited = rateLimit(`ai-search:${user.id}`, 30, 60 * 1000);
    if (limited) return limited;
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const store = getStore();
    const [memories, chunks] = await Promise.all([
      store.listMemories(user.id),
      store.listChunks(user.id),
    ]);
    const result = await answerFromMemories(parsed.data.query, memories, chunks);
    return NextResponse.json({
      answer: result.answer,
      citations: result.citations,
      references: result.references.map(toPublicMemory),
      source: result.source,
      retrievedChunks: result.retrievedChunks,
    });
  } catch (err) {
    return serverError(err);
  }
}
