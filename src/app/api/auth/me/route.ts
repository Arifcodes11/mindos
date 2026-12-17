import { NextResponse } from "next/server";
import { getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    return NextResponse.json({ user });
  } catch (err) {
    return serverError(err);
  }
}
