import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore, toPublicReminder } from "@/lib/server/store";
import { badRequest, getSessionUser, serverError, unauthorized } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  title: z.string().trim().min(1, "Please give your reminder a title.").max(200),
  details: z.string().trim().max(2000).default(""),
  datetime: z
    .string()
    .min(1, "Please pick a date and time.")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Please pick a valid date and time.")
    .transform((v) => new Date(v).toISOString()),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const reminders = await getStore().listReminders(user.id);
    return NextResponse.json(reminders.map(toPublicReminder));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
    const reminder = await getStore().createReminder(
      user.id,
      parsed.data.title,
      parsed.data.details,
      parsed.data.datetime,
    );
    return NextResponse.json(toPublicReminder(reminder), { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
