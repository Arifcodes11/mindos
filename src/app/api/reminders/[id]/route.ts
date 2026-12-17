import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/server/store";
import { getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await params;
    const deleted = await getStore().deleteReminder(user.id, id);
    if (!deleted) return NextResponse.json({ error: "Reminder not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
