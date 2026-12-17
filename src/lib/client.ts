export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Memory {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  sourceType: "note" | "link" | "upload";
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  chunks?: number;
}

export interface Reminder {
  id: string;
  title: string;
  details: string;
  datetime: string;
  createdAt: string;
}

export interface Citation {
  memoryId: string;
  title: string;
  snippet: string;
  score: number;
}

export interface Insights {
  total: number;
  totalChars: number;
  pinnedCount: number;
  tagCount: number;
  remindersUpcoming: number;
  tags: Array<{ tag: string; count: number; titles: string[] }>;
  cooccurrence: Array<{ a: string; b: string; count: number }>;
  byMonth: Array<{ month: string; count: number }>;
  recent: Array<{ id: string; title: string; tags: string[]; pinned: boolean; createdAt: string }>;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body && typeof init.body === "string"
        ? { "Content-Type": "application/json" }
        : {}),
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error || `Request failed (${res.status}). Please try again.`,
    );
  }
  return data as T;
}

export const DEMO = { email: "demo@mindos.app", password: "Demo@12345" };

export async function demoLogin(): Promise<AuthUser> {
  const data = await api<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(DEMO),
  });
  return data.user;
}

export function parseTags(input: string): string[] {
  return [
    ...new Set(
      input
        .split(/[,\s]+/)
        .map((t) => t.replace(/^#/, "").trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, 12);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
