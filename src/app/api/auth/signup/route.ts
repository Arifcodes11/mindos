import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getStore, toPublicUser } from "@/lib/server/store";
import { badRequest, createSessionToken, serverError, setSessionCookie } from "@/lib/server/auth";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(80),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const { name, email, password } = parsed.data;
    const limited = rateLimit(`signup:${clientIp(req)}`, 5, 60 * 60 * 1000);
    if (limited) return limited;

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await getStore().createUser(name, email, passwordHash);
    if (!user) {
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in." },
        { status: 409 },
      );
    }
    const publicUser = toPublicUser(user);
    const token = await createSessionToken(publicUser);
    return setSessionCookie(NextResponse.json({ user: publicUser }, { status: 201 }), token);
  } catch (err) {
    return serverError(err);
  }
}
