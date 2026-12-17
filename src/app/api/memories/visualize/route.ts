import { NextResponse } from "next/server";
import { buildInsights } from "@/lib/server/insights";
import { getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Alias of /api/insights (kept for the original dashboard contract).
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    return NextResponse.json(await buildInsights(user.id));
  } catch (err) {
    return serverError(err);
  }
}
