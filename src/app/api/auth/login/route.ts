import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getStore, toPublicUser } from "@/lib/server/store";
import { badRequest, createSessionToken, serverError, setSessionCookie } from "@/lib/server/auth";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

// Compared against when the email does not exist, so response timing does
// not reveal whether an account exists. Not a real credential.
const DUMMY_HASH = "$2b$12$KDUe7M5yDCbs2ELYhpCR9ORvoIvki7vpmeZrUrSQuRLC6lAC7u9X.";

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
    const limited = rateLimit(`login:${clientIp(req)}:${email}`, 10, 15 * 60 * 1000);
    if (limited) return limited;

    const user = await getStore().findUserByEmail(email);
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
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
