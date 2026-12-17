"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  BarChart3,
  BellRing,
  BookOpenText,
  ExternalLink,
  FileUp,
  Home,
  Link2,
  LogOut,
  MessageSquareQuote,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import {
  api,
  formatDate,
  parseTags,
  type AuthUser,
  type Citation,
  type Insights,
  type Memory,
  type Reminder,
} from "@/lib/client";

type View = "overview" | "library" | "ask" | "capture" | "reminders" | "insights";

const NAV: Array<{ id: View; label: string; icon: typeof Home }> = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "library", label: "Library", icon: BookOpenText },
  { id: "ask", label: "Ask MindOS", icon: MessageSquareQuote },
  { id: "capture", label: "Capture", icon: Plus },
  { id: "reminders", label: "Reminders", icon: BellRing },
  { id: "insights", label: "Insights", icon: BarChart3 },
];

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  source?: string;
}

const SUGGESTIONS = [
  "What do I know about Spring Boot and Kafka?",
  "Summarise my product ideas",
  "What are my productivity habits?",
  "What is my plan to become an AI engineer?",
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [view, setView] = useState<View>("overview");
  const [memories, setMemories] = useState<Memory[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [libraryTag, setLibraryTag] = useState<string | null>(null);
  const [askSeed, setAskSeed] = useState("");

  const refresh = useCallback(async () => {
    const [mems, rems, ins] = await Promise.all([
      api<Memory[]>("/api/memories"),
      api<Reminder[]>("/api/reminders"),
      api<Insights>("/api/insights"),
    ]);
    setMemories(mems);
    setReminders(rems);
    setInsights(ins);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { user: me } = await api<{ user: AuthUser }>("/api/auth/me");
        setUser(me);
        setAuthChecked(true);
        await refresh();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("signed in")) {
          router.replace("/login");
          return;
        }
        setAuthChecked(true);
        setLoadError(msg || "Could not load your vault.");
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh, router]);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    toast.success("Signed out. See you soon!");
    router.push("/");
  }

  function goAsk(question: string) {
    setAskSeed(question);
    setView("ask");
  }

  if (!authChecked || (loading && !user)) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-5" style={{ background: "var(--bg)" }}>
        <Logo size={44} />
        <div className="spinner" />
        <p style={{ color: "var(--muted)" }}>Opening your second brain…</p>
      </main>
    );
  }

  const initials = (user?.name ?? "M").split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
  const upcoming = reminders.filter((r) => new Date(r.datetime).getTime() >= Date.now());

  return (
    <div className="min-h-screen lg:flex" style={{ background: "var(--bg)" }}>
      {/* Sidebar (desktop) */}
      <aside
        className="hidden lg:flex flex-col w-[272px] shrink-0 sticky top-0 h-screen px-5 py-6 border-r"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <Link href="/" aria-label="MindOS home"><Logo /></Link>
        <nav className="mt-10 space-y-1.5">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`nav-item ${view === item.id ? "nav-item-active" : ""}`}
            >
              <item.icon size={19} />
              {item.label}
              {item.id === "reminders" && upcoming.length > 0 && (
                <span className="ml-auto text-xs font-bold rounded-full px-2 py-0.5"
                  style={{ background: "var(--spark)", color: "#211a33" }}>
                  {upcoming.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
          <div className="card-soft p-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shrink-0"
                style={{ background: "linear-gradient(120deg,#6d4bd8,#b04bd8)" }}>
                {initials}
              </span>
              <div className="min-w-0">
                <p className="font-semibold truncate">{user?.name}</p>
                <p className="text-xs truncate" style={{ color: "var(--muted)" }}>{user?.email}</p>
              </div>
            </div>
            <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
              {user?.email === "demo@mindos.app" ? "Demo account" : "MindOS member"}
              {user?.createdAt ? ` · since ${formatDate(user.createdAt)}` : ""}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <ThemeToggle />
            <button onClick={logout} className="inline-flex items-center gap-2 font-semibold text-sm px-3 py-2 rounded-full transition hover:-translate-y-0.5"
              style={{ color: "var(--danger)" }}>
              <LogOut size={17} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 px-5 py-4 flex items-center justify-between border-b backdrop-blur"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <Logo size={32} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={logout} aria-label="Sign out" className="w-10 h-10 rounded-full border inline-flex items-center justify-center"
            style={{ borderColor: "var(--line)", color: "var(--danger)", background: "var(--surface)" }}>
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <main className="flex-1 min-w-0 px-5 sm:px-9 py-8 pb-28 lg:pb-12 max-w-[1100px] mx-auto w-full">
        {loadError ? (
          <div className="card p-10 text-center">
            <h2 className="font-display text-3xl font-semibold">Could not load your vault</h2>
            <p className="mt-3" style={{ color: "var(--muted)" }}>{loadError}</p>
            <button className="btn-primary mt-6" onClick={() => window.location.reload()}>Retry</button>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center gap-4 py-24">
            <div className="spinner" />
            <p style={{ color: "var(--muted)" }}>Loading memories…</p>
          </div>
        ) : (
          <>
            {view === "overview" && (
              <Overview
                user={user}
                memories={memories}
                reminders={upcoming}
                insights={insights}
                onNavigate={setView}
                onTag={(tag) => { setLibraryTag(tag); setView("library"); }}
                onAsk={goAsk}
                refresh={refresh}
              />
            )}
            {view === "library" && (
              <Library memories={memories} initialTag={libraryTag} refresh={refresh} onNavigate={setView} />
            )}
            {view === "ask" && <Ask seed={askSeed} clearSeed={() => setAskSeed("")} memoryCount={memories.length} onNavigate={setView} />}
            {view === "capture" && <Capture refresh={refresh} onNavigate={setView} />}
            {view === "reminders" && <RemindersView reminders={reminders} refresh={refresh} />}
            {view === "insights" && <InsightsView insights={insights} onTag={(tag) => { setLibraryTag(tag); setView("library"); }} />}
          </>
        )}
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="grid grid-cols-6">
          {NAV.map((item) => (
            <button key={item.id} onClick={() => setView(item.id)}
              className="flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-semibold"
              style={{ color: view === item.id ? "var(--iris)" : "var(--muted)" }}>
              <item.icon size={20} />
              {item.label.replace(" MindOS", "")}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

/* ------------------------------- Overview ------------------------------- */

function Overview({
  user, memories, reminders, insights, onNavigate, onTag, onAsk, refresh,
}: {
  user: AuthUser | null;
  memories: Memory[];
  reminders: Reminder[];
  insights: Insights | null;
  onNavigate: (v: View) => void;
  onTag: (tag: string) => void;
  onAsk: (q: string) => void;
  refresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [saving, setSaving] = useState(false);
  const firstName = (user?.name ?? "there").split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  async function quickCapture(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Add a title and some content first.");
      return;
    }
    setSaving(true);
    try {
      const saved = await api<Memory>("/api/memories", {
        method: "POST",
        body: JSON.stringify({ title, content, tags: parseTags(tags) }),
      });
      toast.success(`Saved & embedded in ${saved.chunks ?? 1} chunk(s)`);
      setTitle(""); setContent(""); setTags("");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save memory");
    } finally {
      setSaving(false);
    }
  }

  const stats = [
    { label: "Memories", value: insights?.total ?? memories.length },
    { label: "Tags", value: insights?.tagCount ?? 0 },
    { label: "Pinned", value: insights?.pinnedCount ?? 0 },
    { label: "Upcoming reminders", value: reminders.length },
  ];

  return (
    <div className="animate-rise">
      <p className="eyebrow">Overview</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
        {greeting}, <span className="grad-text">{firstName}.</span>
      </h1>
      <p className="mt-3 text-lg" style={{ color: "var(--muted)" }}>
        {memories.length === 0
          ? "Your vault is empty — capture your first memory below."
          : `Your second brain holds ${memories.length} ${memories.length === 1 ? "memory" : "memories"}. Ask it anything.`}
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {stats.map((s) => (
          <div key={s.label} className="card-soft p-5">
            <p className="font-display text-4xl font-semibold">{s.value}</p>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-5 mt-6">
        <form onSubmit={quickCapture} className="card p-6 lg:col-span-3">
          <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
            <Sparkles size={21} style={{ color: "var(--spark)" }} /> Quick capture
          </h2>
          <input className="input mt-5" placeholder="Title — e.g. Idea: voice notes for MindOS" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="input mt-3" rows={4} placeholder="Write the thought down. It will be chunked, embedded and searchable instantly…" value={content} onChange={(e) => setContent(e.target.value)} />
          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <input className="input flex-1" placeholder="Tags, comma separated" value={tags} onChange={(e) => setTags(e.target.value)} />
            <button type="submit" disabled={saving} className="btn-primary shrink-0">
              {saving ? "Saving…" : "Save memory"}
            </button>
          </div>
          <button type="button" onClick={() => onNavigate("capture")} className="mt-4 text-sm font-semibold inline-flex items-center gap-1.5" style={{ color: "var(--iris)" }}>
            <FileUp size={15} /> Or capture a link / upload a file
          </button>
        </form>

        <div className="card-soft p-6 lg:col-span-2">
          <h2 className="font-display text-2xl font-semibold">Ask your vault</h2>
          <div className="mt-4 space-y-2.5">
            {SUGGESTIONS.map((q) => (
              <button key={q} onClick={() => onAsk(q)}
                className="w-full text-left rounded-xl px-4 py-3 font-medium transition hover:-translate-y-0.5 border"
                style={{ background: "var(--surface-2)", borderColor: "var(--line)" }}>
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-5 mt-6">
        <section className="lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Recent memories</h2>
            <button onClick={() => onNavigate("library")} className="text-sm font-semibold" style={{ color: "var(--iris)" }}>Open library →</button>
          </div>
          <div className="space-y-3 mt-4">
            {memories.length === 0 && (
              <div className="card-soft p-6 text-center" style={{ color: "var(--muted)" }}>
                Nothing here yet. Your first capture will appear here.
              </div>
            )}
            {memories.slice(0, 5).map((m) => (
              <article key={m.id} className="card-soft p-5">
                <div className="flex items-start gap-2">
                  <h3 className="font-semibold text-[17px] flex-1">{m.title}</h3>
                  {m.pinned && <Pin size={16} style={{ color: "var(--spark)" }} />}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed line-clamp-2" style={{ color: "var(--muted)" }}>{m.content}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {m.tags.map((t) => (
                    <button key={t} onClick={() => onTag(t)} className="chip hover:opacity-80">#{t}</button>
                  ))}
                  <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>{formatDate(m.createdAt)}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="lg:col-span-2 space-y-5">
          <div className="card-soft p-6">
            <h2 className="font-display text-[22px] font-semibold">Tag cloud</h2>
            <div className="flex flex-wrap gap-2 mt-4">
              {(insights?.tags ?? []).filter((t) => t.tag !== "untagged").length === 0 && (
                <p className="text-sm" style={{ color: "var(--muted)" }}>Tags will appear as you capture memories.</p>
              )}
              {(insights?.tags ?? []).filter((t) => t.tag !== "untagged").map((t) => (
                <button key={t.tag} onClick={() => onTag(t.tag)} className="chip hover:opacity-80"
                  style={{ fontSize: `${12 + Math.min(t.count, 5)}px` }}>
                  #{t.tag} · {t.count}
                </button>
              ))}
            </div>
          </div>
          <div className="card-soft p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] font-semibold">Coming up</h2>
              <button onClick={() => onNavigate("reminders")} className="text-sm font-semibold" style={{ color: "var(--iris)" }}>All →</button>
            </div>
            <div className="mt-4 space-y-3">
              {reminders.length === 0 && <p className="text-sm" style={{ color: "var(--muted)" }}>No upcoming reminders.</p>}
              {reminders.slice(0, 4).map((r) => (
                <div key={r.id} className="flex gap-3">
                  <BellRing size={17} className="shrink-0 mt-0.5" style={{ color: "var(--spark)" }} />
                  <div>
                    <p className="font-medium leading-snug">{r.title}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{new Date(r.datetime).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------- Library ------------------------------- */

function Library({
  memories, initialTag, refresh, onNavigate,
}: {
  memories: Memory[];
  initialTag: string | null;
  refresh: () => Promise<void>;
  onNavigate: (v: View) => void;
}) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(initialTag);
  const [editing, setEditing] = useState<Memory | null>(null);

  useEffect(() => setTag(initialTag), [initialTag]);

  const allTags = useMemo(
    () => [...new Set(memories.flatMap((m) => m.tags))].sort(),
    [memories],
  );
  const filtered = memories.filter((m) => {
    if (tag && !m.tags.includes(tag)) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      m.title.toLowerCase().includes(q) ||
      m.content.toLowerCase().includes(q) ||
      m.tags.some((t) => t.includes(q))
    );
  });

  async function togglePin(m: Memory) {
    try {
      await api(`/api/memories/${m.id}`, { method: "PUT", body: JSON.stringify({ pinned: !m.pinned }) });
      toast.success(m.pinned ? "Unpinned" : "Pinned to top");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update memory");
    }
  }

  async function remove(m: Memory) {
    if (!window.confirm(`Delete “${m.title}”? This cannot be undone.`)) return;
    try {
      await api(`/api/memories/${m.id}`, { method: "DELETE" });
      toast.success("Memory deleted");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete memory");
    }
  }

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Library</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">Your memories</h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>
            {filtered.length} of {memories.length} shown{tag ? <> · filtered by <strong>#{tag}</strong></> : ""}
          </p>
        </div>
        <button onClick={() => onNavigate("capture")} className="btn-primary">
          <Plus size={18} /> Capture memory
        </button>
      </div>

      <div className="relative mt-7">
        <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
        <input className="input !pl-11 !py-3.5 !rounded-full" placeholder="Filter by title, content or tag…"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={() => setTag(null)} className={`chip ${!tag ? "chip-active" : ""}`}>All tags</button>
          {allTags.map((t) => (
            <button key={t} onClick={() => setTag(tag === t ? null : t)} className={`chip ${tag === t ? "chip-active" : ""}`}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card p-12 text-center mt-8">
          <BookOpenText size={40} className="mx-auto" style={{ color: "var(--iris)" }} />
          <h2 className="font-display text-3xl font-semibold mt-4">
            {memories.length === 0 ? "Your library is empty" : "No memories match"}
          </h2>
          <p className="mt-2" style={{ color: "var(--muted)" }}>
            {memories.length === 0
              ? "Capture your first note, link or file and it becomes searchable instantly."
              : "Try a different search or clear the tag filter."}
          </p>
          <button onClick={() => onNavigate("capture")} className="btn-primary mt-6">
            <Plus size={18} /> Capture a memory
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 mt-8">
          {filtered.map((m) => (
            <article key={m.id} className="card-soft p-6 flex flex-col transition hover:-translate-y-1 duration-300">
              <div className="flex items-start gap-2">
                <h3 className="font-display text-[21px] font-semibold leading-snug flex-1">{m.title}</h3>
                <button onClick={() => togglePin(m)} aria-label={m.pinned ? "Unpin" : "Pin"}
                  className="shrink-0 p-1.5 rounded-full transition hover:scale-110"
                  style={{ color: m.pinned ? "var(--spark)" : "var(--muted)" }}>
                  {m.pinned ? <Pin size={18} /> : <PinOff size={18} />}
                </button>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed line-clamp-4 flex-1" style={{ color: "var(--muted)" }}>{m.content}</p>
              {m.sourceUrl && (
                <a href={m.sourceUrl} target="_blank" rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold break-all" style={{ color: "var(--iris)" }}>
                  <ExternalLink size={14} className="shrink-0" /> {m.sourceUrl}
                </a>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip capitalize">{m.sourceType}</span>
                {m.tags.map((t) => (
                  <button key={t} onClick={() => setTag(t)} className="chip hover:opacity-80">#{t}</button>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t flex items-center gap-2" style={{ borderColor: "var(--line)" }}>
                <span className="text-xs mr-auto" style={{ color: "var(--muted)" }}>{formatDate(m.createdAt)}</span>
                <button onClick={() => setEditing(m)} className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full border transition hover:-translate-y-0.5"
                  style={{ borderColor: "var(--line)" }}>
                  <Pencil size={14} /> Edit
                </button>
                <button onClick={() => remove(m)} className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full border transition hover:-translate-y-0.5"
                  style={{ borderColor: "var(--line)", color: "var(--danger)" }}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <EditMemoryModal memory={editing} onClose={() => setEditing(null)} refresh={refresh} />
      )}
    </div>
  );
}

function EditMemoryModal({
  memory, onClose, refresh,
}: {
  memory: Memory;
  onClose: () => void;
  refresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState(memory.title);
  const [content, setContent] = useState(memory.content);
  const [tags, setTags] = useState(memory.tags.join(", "));
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/api/memories/${memory.id}`, {
        method: "PUT",
        body: JSON.stringify({ title, content, tags: parseTags(tags) }),
      });
      toast.success("Memory updated & re-embedded");
      await refresh();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update memory");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(10,6,24,.55)", backdropFilter: "blur(6px)" }}>
      <form onSubmit={submit} className="card w-full max-w-xl p-7 max-h-[90vh] overflow-y-auto animate-rise">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-semibold">Edit memory</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-full border" style={{ borderColor: "var(--line)" }}>
            <X size={18} />
          </button>
        </div>
        <label className="block text-sm font-semibold mt-6 mb-1.5">Title</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <label className="block text-sm font-semibold mt-4 mb-1.5">Content</label>
        <textarea className="input" rows={8} value={content} onChange={(e) => setContent(e.target.value)} required />
        <label className="block text-sm font-semibold mt-4 mb-1.5">Tags</label>
        <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="comma, separated, tags" />
        <div className="flex gap-3 mt-7">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------------------------------- Ask --------------------------------- */

function Ask({
  seed, clearSeed, memoryCount, onNavigate,
}: {
  seed: string;
  clearSeed: () => void;
  memoryCount: number;
  onNavigate: (v: View) => void;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Ask me anything about your saved knowledge. I retrieve the most relevant chunks of your memories and answer with citations.",
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = useCallback(
    async (raw: string) => {
      const message = raw.trim();
      if (!message || thinking) return;
      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: message }]);
      setThinking(true);
      try {
        const history = messages
          .filter((m) => m.role === "user" || m.citations)
          .slice(-6)
          .map((m) => ({ role: m.role, content: m.content }));
        const data = await api<{ reply: string; citations: Citation[]; source: string }>(
          "/api/chat",
          { method: "POST", body: JSON.stringify({ message, history }) },
        );
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply, citations: data.citations, source: data.source },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              err instanceof Error
                ? `Sorry — ${err.message}`
                : "Sorry, I could not get a response. Please try again.",
          },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [messages, thinking],
  );

  useEffect(() => {
    if (seed) {
      clearSeed();
      void send(seed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  return (
    <div className="animate-rise flex flex-col" style={{ minHeight: "calc(100vh - 150px)" }}>
      <p className="eyebrow">Ask MindOS</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
        Talk to your <span className="grad-text">knowledge</span>
      </h1>
      <p className="mt-2" style={{ color: "var(--muted)" }}>
        Retrieval-augmented answers over {memoryCount} {memoryCount === 1 ? "memory" : "memories"} — grounded, cited, private.
      </p>

      {memoryCount === 0 && (
        <div className="card-soft p-6 mt-6 flex flex-wrap items-center gap-4">
          <p className="flex-1" style={{ color: "var(--muted)" }}>
            Your vault is empty, so there is nothing to retrieve yet. Capture a memory first.
          </p>
          <button onClick={() => onNavigate("capture")} className="btn-primary">Capture a memory</button>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto mt-7 space-y-5 pr-1" style={{ maxHeight: "52vh" }}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[88%] sm:max-w-[78%] rounded-3xl px-5 py-4"
              style={
                m.role === "user"
                  ? { background: "linear-gradient(120deg,#6d4bd8,#b04bd8)", color: "#fff", borderBottomRightRadius: 8 }
                  : { background: "var(--surface)", border: "1px solid var(--line)", borderBottomLeftRadius: 8 }
              }
            >
              <p className="whitespace-pre-wrap leading-relaxed text-[15.5px]">{m.content}</p>
              {m.citations && m.citations.length > 0 && (
                <div className="mt-4 pt-3 border-t space-y-2" style={{ borderColor: "var(--line)" }}>
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--muted)" }}>
                    Sources · {m.source === "gemini" ? "Gemini + retrieval" : "retrieval"}
                  </p>
                  {m.citations.map((c) => (
                    <div key={c.memoryId} className="rounded-xl px-3.5 py-2.5 text-sm" style={{ background: "var(--surface-2)" }}>
                      <span className="font-semibold">{c.title}</span>
                      <span className="ml-2 text-xs font-bold" style={{ color: "var(--iris)" }}>
                        match {Math.round(c.score * 100)}%
                      </span>
                      <p className="mt-0.5 line-clamp-2" style={{ color: "var(--muted)" }}>{c.snippet}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex justify-start">
            <div className="rounded-3xl px-5 py-4 flex items-center gap-2 border" style={{ background: "var(--surface)", borderColor: "var(--line)", borderBottomLeftRadius: 8 }}>
              <span className="typing-dot" />
              <span className="typing-dot" style={{ animationDelay: ".18s" }} />
              <span className="typing-dot" style={{ animationDelay: ".36s" }} />
              <span className="text-sm ml-1" style={{ color: "var(--muted)" }}>Retrieving from your memories…</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-6">
        {SUGGESTIONS.map((q) => (
          <button key={q} onClick={() => void send(q)} disabled={thinking} className="chip hover:opacity-80 disabled:opacity-50">
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); void send(input); }}
        className="flex gap-3 mt-4"
      >
        <input
          className="input flex-1 !rounded-full !py-3.5 !px-5"
          placeholder="Ask your memories anything…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={thinking || !input.trim()} className="btn-primary !px-6 shrink-0" aria-label="Send">
          <Send size={18} /> <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}

/* -------------------------------- Capture ------------------------------- */

function Capture({
  refresh, onNavigate,
}: {
  refresh: () => Promise<void>;
  onNavigate: (v: View) => void;
}) {
  const [tab, setTab] = useState<"note" | "link" | "upload">("note");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  async function saveNote(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setResult("");
    try {
      const saved = await api<Memory>("/api/memories", {
        method: "POST",
        body: JSON.stringify({ title, content, tags: parseTags(tags) }),
      });
      toast.success("Memory saved");
      setResult(`“${saved.title}” saved and embedded in ${saved.chunks ?? 1} chunk(s). Ask MindOS about it now.`);
      setTitle(""); setContent(""); setTags("");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save memory");
    } finally { setBusy(false); }
  }

  async function saveLink(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setResult("");
    try {
      const saved = await api<Memory>("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          title: title || url,
          content: content || `Saved link: ${url}`,
          tags: parseTags(tags),
          sourceType: "link",
          sourceUrl: url,
        }),
      });
      toast.success("Link saved as a memory");
      setResult(`“${saved.title}” saved with its source link and embedded in ${saved.chunks ?? 1} chunk(s).`);
      setTitle(""); setContent(""); setTags(""); setUrl("");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save link");
    } finally { setBusy(false); }
  }

  async function upload(e: FormEvent) {
    e.preventDefault();
    if (!file) { toast.error("Choose a .txt or .md file first."); return; }
    setBusy(true); setResult("");
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await api<{ memory: Memory; chunks: number }>("/api/upload", {
        method: "POST",
        body: form,
      });
      toast.success("File saved as a memory");
      setResult(`“${data.memory.title}” imported and chunked into ${data.chunks} embedded chunk(s).`);
      setFile(null);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally { setBusy(false); }
  }

  const tabs = [
    { id: "note" as const, label: "Note", icon: BookOpenText },
    { id: "link" as const, label: "Link", icon: Link2 },
    { id: "upload" as const, label: "Upload file", icon: FileUp },
  ];

  return (
    <div className="animate-rise max-w-3xl">
      <p className="eyebrow">Capture</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
        Feed your <span className="grad-text">second brain</span>
      </h1>
      <p className="mt-2" style={{ color: "var(--muted)" }}>
        Everything you capture is chunked and embedded instantly — searchable and askable right away.
      </p>

      <div className="flex gap-2 mt-8 p-1.5 rounded-full border w-fit" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold transition"
            style={tab === t.id
              ? { background: "linear-gradient(120deg,#6d4bd8,#b04bd8)", color: "#fff" }
              : { color: "var(--muted)" }}>
            <t.icon size={17} /> {t.label}
          </button>
        ))}
      </div>

      <div className="card p-7 mt-6">
        {tab === "note" && (
          <form onSubmit={saveNote} className="space-y-4">
            <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <textarea className="input" rows={8} placeholder="Write it down — ideas, notes, summaries, anything worth remembering…" value={content} onChange={(e) => setContent(e.target.value)} required />
            <input className="input" placeholder="Tags, comma separated (e.g. java, career, idea)" value={tags} onChange={(e) => setTags(e.target.value)} />
            <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Saving…" : "Save memory"}</button>
          </form>
        )}
        {tab === "link" && (
          <form onSubmit={saveLink} className="space-y-4">
            <input className="input" type="url" placeholder="https://example.com/article-worth-remembering" value={url} onChange={(e) => setUrl(e.target.value)} required />
            <input className="input" placeholder="Title (optional — defaults to the URL)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className="input" rows={5} placeholder="Your notes on this link — why it matters, key takeaways…" value={content} onChange={(e) => setContent(e.target.value)} />
            <input className="input" placeholder="Tags, comma separated" value={tags} onChange={(e) => setTags(e.target.value)} />
            <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Saving…" : "Save link memory"}</button>
          </form>
        )}
        {tab === "upload" && (
          <form onSubmit={upload} className="space-y-4">
            <label
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 cursor-pointer text-center transition hover:opacity-85"
              style={{ borderColor: "var(--iris)", background: "var(--surface-2)" }}
            >
              <FileUp size={36} style={{ color: "var(--iris)" }} />
              <span className="font-semibold">{file ? file.name : "Choose a .txt or .md file"}</span>
              <span className="text-sm" style={{ color: "var(--muted)" }}>
                {file ? `${(file.size / 1024).toFixed(1)} KB ready` : "Plain text / markdown up to 512 KB · a leading # heading becomes the title"}
              </span>
              <input type="file" accept=".txt,.md,.markdown,.text,text/plain,text/markdown" className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              For PDFs, export or copy the text into a .txt/.md file first — PDF extraction is on the roadmap.
            </p>
            <button type="submit" disabled={busy || !file} className="btn-primary w-full">
              {busy ? "Importing…" : "Upload & embed"}
            </button>
          </form>
        )}

        {result && (
          <div className="mt-6 rounded-2xl px-5 py-4 flex flex-wrap items-center gap-3"
            style={{ background: "var(--surface-2)", border: "1px solid var(--line)" }}>
            <Sparkles size={18} style={{ color: "var(--spark)" }} />
            <p className="flex-1 font-medium">{result}</p>
            <button onClick={() => onNavigate("ask")} className="btn-primary !py-2 !px-4 text-sm">Ask about it</button>
            <button onClick={() => onNavigate("library")} className="btn-ghost !py-2 !px-4 text-sm">View library</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- Reminders ------------------------------ */

function RemindersView({
  reminders, refresh,
}: {
  reminders: Reminder[];
  refresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [datetime, setDatetime] = useState("");
  const [busy, setBusy] = useState(false);
  const now = Date.now();
  const upcoming = reminders.filter((r) => new Date(r.datetime).getTime() >= now);
  const past = reminders.filter((r) => new Date(r.datetime).getTime() < now).reverse();

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !datetime) {
      toast.error("Add a title and pick a date/time.");
      return;
    }
    setBusy(true);
    try {
      await api("/api/reminders", {
        method: "POST",
        body: JSON.stringify({ title, details, datetime }),
      });
      toast.success("Reminder set");
      setTitle(""); setDetails(""); setDatetime("");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not set reminder");
    } finally { setBusy(false); }
  }

  async function remove(r: Reminder) {
    try {
      await api(`/api/reminders/${r.id}`, { method: "DELETE" });
      toast.success("Reminder deleted");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete reminder");
    }
  }

  const list = (items: Reminder[], empty: string) =>
    items.length === 0 ? (
      <p className="text-sm py-2" style={{ color: "var(--muted)" }}>{empty}</p>
    ) : (
      <div className="space-y-3">
        {items.map((r) => {
          const dueSoon = new Date(r.datetime).getTime() - now < 24 * 3600 * 1000 && new Date(r.datetime).getTime() >= now;
          return (
            <div key={r.id} className="card-soft p-5 flex items-start gap-4">
              <span className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: "var(--surface-2)", color: dueSoon ? "var(--spark)" : "var(--iris)" }}>
                <BellRing size={20} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{r.title}{dueSoon && <span className="chip ml-2" style={{ color: "var(--spark)" }}>due soon</span>}</p>
                {r.details && <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>{r.details}</p>}
                <p className="text-xs mt-1.5" style={{ color: "var(--muted)" }}>{new Date(r.datetime).toLocaleString()}</p>
              </div>
              <button onClick={() => remove(r)} aria-label="Delete reminder"
                className="p-2 rounded-full border transition hover:-translate-y-0.5 shrink-0"
                style={{ borderColor: "var(--line)", color: "var(--danger)" }}>
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>
    );

  return (
    <div className="animate-rise max-w-3xl">
      <p className="eyebrow">Reminders</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
        Never let it <span className="grad-text">fade</span>
      </h1>
      <p className="mt-2" style={{ color: "var(--muted)" }}>
        Resurface what matters, when it matters.
      </p>

      <form onSubmit={add} className="card p-7 mt-8 space-y-4">
        <input className="input" placeholder="Reminder title — e.g. Review Kafka notes" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea className="input" rows={2} placeholder="Details (optional)" value={details} onChange={(e) => setDetails(e.target.value)} />
        <div className="flex flex-col sm:flex-row gap-3">
          <input className="input flex-1" type="datetime-local" value={datetime} onChange={(e) => setDatetime(e.target.value)} required />
          <button type="submit" disabled={busy} className="btn-primary shrink-0">
            <BellRing size={17} /> {busy ? "Setting…" : "Set reminder"}
          </button>
        </div>
      </form>

      <h2 className="font-display text-2xl font-semibold mt-10 mb-4">Upcoming ({upcoming.length})</h2>
      {list(upcoming, "No upcoming reminders. Set your first one above.")}
      {past.length > 0 && (
        <>
          <h2 className="font-display text-2xl font-semibold mt-10 mb-4">Past ({past.length})</h2>
          {list(past, "")}
        </>
      )}
    </div>
  );
}

/* -------------------------------- Insights ------------------------------ */

function InsightsView({
  insights, onTag,
}: {
  insights: Insights | null;
  onTag: (tag: string) => void;
}) {
  if (!insights || insights.total === 0) {
    return (
      <div className="animate-rise">
        <p className="eyebrow">Insights</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">Your knowledge, mapped</h1>
        <div className="card p-12 text-center mt-8">
          <BarChart3 size={40} className="mx-auto" style={{ color: "var(--iris)" }} />
          <p className="mt-4 text-lg" style={{ color: "var(--muted)" }}>
            Capture a few tagged memories and your map will appear here.
          </p>
        </div>
      </div>
    );
  }

  const tags = insights.tags.filter((t) => t.tag !== "untagged");
  const maxTag = Math.max(...tags.map((t) => t.count), 1);
  const maxMonth = Math.max(...insights.byMonth.map((m) => m.count), 1);

  // Tag co-occurrence graph: top tags on a circle, edges weighted by count.
  const graphTags = tags.slice(0, 10);
  const pos = new Map(
    graphTags.map((t, i) => {
      const angle = (i / Math.max(graphTags.length, 1)) * Math.PI * 2 - Math.PI / 2;
      return [t.tag, { x: 260 + Math.cos(angle) * 185, y: 230 + Math.sin(angle) * 165, count: t.count }];
    }),
  );
  const edges = insights.cooccurrence.filter((e) => pos.has(e.a) && pos.has(e.b));

  return (
    <div className="animate-rise">
      <p className="eyebrow">Insights</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
        Your knowledge, <span className="grad-text">mapped</span>
      </h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {[
          { label: "Memories", value: insights.total },
          { label: "Tags", value: insights.tagCount },
          { label: "Knowledge size", value: `${(insights.totalChars / 1024).toFixed(1)} KB` },
          { label: "Pinned", value: insights.pinnedCount },
        ].map((s) => (
          <div key={s.label} className="card-soft p-5">
            <p className="font-display text-4xl font-semibold">{s.value}</p>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <section className="card p-7">
          <h2 className="font-display text-2xl font-semibold">Memories by tag</h2>
          <div className="space-y-3 mt-6">
            {tags.map((t) => (
              <button key={t.tag} onClick={() => onTag(t.tag)} className="flex items-center gap-3 w-full text-left group">
                <span className="w-32 truncate font-medium group-hover:underline">#{t.tag}</span>
                <span className="flex-1 h-4 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                  <span className="block h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.max(7, (t.count / maxTag) * 100)}%`, background: "linear-gradient(90deg,#6d4bd8,#b04bd8)" }} />
                </span>
                <span className="w-7 text-right font-semibold">{t.count}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card p-7">
          <h2 className="font-display text-2xl font-semibold">Capture rhythm</h2>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Memories saved per month</p>
          <div className="flex items-end gap-3 mt-8 h-44">
            {insights.byMonth.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                <span className="font-bold text-sm">{m.count}</span>
                <div className="w-full max-w-[52px] rounded-t-xl transition-all duration-700"
                  style={{
                    height: `${Math.max(10, (m.count / maxMonth) * 120)}px`,
                    background: "linear-gradient(180deg,var(--spark),#b04bd8)",
                  }} />
                <span className="text-[11px] truncate w-full text-center" style={{ color: "var(--muted)" }}>
                  {new Date(`${m.month}-02`).toLocaleDateString(undefined, { month: "short", year: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card p-7 mt-6">
        <h2 className="font-display text-2xl font-semibold">How your ideas connect</h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          Tags that appear together on the same memories — thicker lines, stronger connections. Click a tag to open it in the library.
        </p>
        {graphTags.length < 2 ? (
          <p className="mt-6" style={{ color: "var(--muted)" }}>Add memories with multiple tags to reveal connections.</p>
        ) : (
          <svg viewBox="0 0 520 460" className="w-full max-w-[640px] mx-auto h-auto mt-4" role="img" aria-label="Tag co-occurrence graph">
            <defs>
              <linearGradient id="graph-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#6d4bd8" />
                <stop offset=".6" stopColor="#b04bd8" />
                <stop offset="1" stopColor="#e8a13a" />
              </linearGradient>
            </defs>
            {edges.map((e, i) => {
              const a = pos.get(e.a)!;
              const b = pos.get(e.b)!;
              return (
                <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke="var(--iris)" strokeOpacity={0.25 + Math.min(e.count, 4) * 0.15}
                  strokeWidth={1 + e.count * 1.4} />
              );
            })}
            {graphTags.map((t) => {
              const p = pos.get(t.tag)!;
              const r = 13 + Math.min(t.count, 6) * 3;
              return (
                <g key={t.tag} onClick={() => onTag(t.tag)} className="cursor-pointer">
                  <circle cx={p.x} cy={p.y} r={r + 8} fill="var(--glow)" />
                  <circle cx={p.x} cy={p.y} r={r} fill="url(#graph-grad)" />
                  <text x={p.x} y={p.y + r + 17} textAnchor="middle" fontSize="13" fontWeight="650" fill="var(--ink)">
                    #{t.tag}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {insights.cooccurrence.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {insights.cooccurrence.slice(0, 8).map((e) => (
              <span key={`${e.a}-${e.b}`} className="chip">#{e.a} × #{e.b} · {e.count}</span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
