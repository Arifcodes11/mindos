import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getStore, toPublicUser, type PublicUser } from "./store";

export const SESSION_COOKIE = "mindos_session";
const SESSION_DAYS = 7;

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (secret) {
    if (secret.length < 32) {
      throw new Error("AUTH_SECRET must be at least 32 characters");
    }
    return new TextEncoder().encode(secret);
  }
  if (process.env.DATABASE_URL) {
    // A real deployment must not sign sessions with a known fallback secret.
    throw new Error("AUTH_SECRET environment variable is required when DATABASE_URL is set");
  }
  // Local/demo in-memory mode only.
  return new TextEncoder().encode("mindos-local-dev-only-secret-change-me");
}

export async function createSessionToken(user: PublicUser): Promise<string> {
  return new SignJWT({ email: user.email, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export function setSessionCookie(response: NextResponse, token: string): NextResponse {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

/** Returns the logged-in user, or null when there is no valid session. */
export async function getSessionUser(): Promise<PublicUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub) return null;
    const user = await getStore().findUserById(payload.sub);
    return user ? toPublicUser(user) : null;
  } catch {
    return null;
  }
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: "You must be signed in to do that." }, { status: 401 });
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function serverError(err: unknown): NextResponse {
  console.error("MindOS API error:", err);
  return NextResponse.json(
    { error: "Something went wrong on the server. Please try again." },
    { status: 500 },
  );
}
