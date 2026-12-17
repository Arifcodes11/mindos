import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getStore, toPublicUser } from "@/lib/server/store";
import { badRequest, createSessionToken, serverError, setSessionCookie } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password.").max(128),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const { email, password } = parsed.data;

    const user = await getStore().findUserByEmail(email);
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) {
      return NextResponse.json(
        { error: "Invalid email or password. Please check and try again." },
        { status: 401 },
      );
    }
    const publicUser = toPublicUser(user);
    const token = await createSessionToken(publicUser);
    return setSessionCookie(NextResponse.json({ user: publicUser }), token);
  } catch (err) {
    return serverError(err);
  }
}
