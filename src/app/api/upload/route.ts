import { NextRequest, NextResponse } from "next/server";
import { getStore, toPublicMemory } from "@/lib/server/store";
import { chunkText } from "@/lib/server/rag";
import { badRequest, getSessionUser, serverError, unauthorized } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 512 * 1024; // 512 KB of text is plenty for a memory
const ALLOWED_EXTENSIONS = [".txt", ".md", ".markdown", ".text"];

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const limited = rateLimit(`upload:${user.id}`, 20, 60 * 60 * 1000);
    if (limited) return limited;

    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");
    if (!file || typeof file === "string") {
      return badRequest("Please choose a file to upload.");
    }

    const name = file.name || "uploaded-note";
    const lower = name.toLowerCase();
    const ext = ALLOWED_EXTENSIONS.find((e) => lower.endsWith(e));
    // MIME types for .md/.txt are reported inconsistently across browsers
    // and tools, so the extension plus the binary sniff below are the guard.
    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Only plain-text files (.txt, .md) are supported right now. Export PDFs or documents to text/markdown and upload that instead.",
        },
        { status: 415 },
      );
    }
    if (file.size === 0) return badRequest("That file is empty.");
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File is too large. Please upload a text file under 512 KB." },
        { status: 413 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.includes(0)) {
      return NextResponse.json(
        { error: "That file looks like binary data, not plain text. Upload a .txt or .md file." },
        { status: 415 },
      );
    }
    const content = buffer.toString("utf-8").trim();
    if (!content) return badRequest("That file has no readable text.");

    // Use the first markdown heading as the title when present.
    const heading = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
    const title = (heading || name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")).slice(0, 200);

    const memory = await getStore().createMemory(user.id, {
      title,
      content: content.slice(0, 50000),
      tags: ["upload", ext.replace(".", "")],
      sourceType: "upload",
    });
    return NextResponse.json(
      {
        ok: true,
        message: "File saved as a memory.",
        memory: toPublicMemory(memory),
        chunks: chunkText(memory.content).length,
      },
      { status: 201 },
    );
  } catch (err) {
    return serverError(err);
  }
}
