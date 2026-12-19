import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore, toPublicMemory } from "@/lib/server/store";
import { badRequest, getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty.").max(200).optional(),
    content: z.string().trim().min(1, "Content cannot be empty.").max(50000).optional(),
    tags: z
      .array(z.string().trim().min(1).max(40))
      .max(12)
      .transform((tags) => [...new Set(tags.map((t) => t.replace(/^#/, "").toLowerCase()))])
      .optional(),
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
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." });

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await params;
    const parsed = updateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const memory = await getStore().updateMemory(user.id, id, parsed.data);
    if (!memory) return NextResponse.json({ error: "Memory not found." }, { status: 404 });
    return NextResponse.json(toPublicMemory(memory));
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await params;
    const deleted = await getStore().deleteMemory(user.id, id);
    if (!deleted) return NextResponse.json({ error: "Memory not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
