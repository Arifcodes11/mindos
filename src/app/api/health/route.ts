import { NextResponse } from "next/server";
import { usingDatabase } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "mindos",
    database: usingDatabase() ? "neon-postgres" : "in-memory-demo",
    ai: process.env.GEMINI_API_KEY ? "gemini+retrieval" : "retrieval",
    time: new Date().toISOString(),
  });
}
