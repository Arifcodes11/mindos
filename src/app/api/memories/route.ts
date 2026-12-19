import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore, toPublicMemory } from "@/lib/server/store";
import { chunkText } from "@/lib/server/rag";
import { badRequest, getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tagsSchema = z
  .array(z.string().trim().min(1).max(40))
  .max(12)
  .default([])
  .transform((tags) => [...new Set(tags.map((t) => t.replace(/^#/, "").toLowerCase()))]);

const createSchema = z.object({
  title: z.string().trim().min(1, "Please give your memory a title.").max(200),
  content: z.string().trim().min(1, "Memory content cannot be empty.").max(50000),
  tags: tagsSchema,
  pinned: z.boolean().optional(),
  sourceType: z.enum(["note", "link", "upload"]).optional(),
  sourceUrl: z
      .string()
      .trim()
      .url("Please enter a valid URL.")
      .max(2000)
      .refine((v) => /^https?:\/\//i.test(v), "Only http(s) links are allowed.")
      .nullable()
      .optional(),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const memories = await getStore().listMemories(user.id);
    return NextResponse.json(memories.map(toPublicMemory));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const memory = await getStore().createMemory(user.id, parsed.data);
    return NextResponse.json(
      { ...toPublicMemory(memory), chunks: chunkText(memory.content).length },
      { status: 201 },
    );
  } catch (err) {
    return serverError(err);
  }
}
