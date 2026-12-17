"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BellRing,
  BookOpenText,
  BrainCircuit,
  FileUp,
  Link2,
  MessageSquareQuote,
  Network,
  Pin,
  Search,
  Sparkles,
  Tags,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { demoLogin, DEMO } from "@/lib/client";

const NODES = [
  { x: 90, y: 300, r: 7, label: "Kafka notes", delay: "0s" },
  { x: 210, y: 150, r: 9, label: "Product ideas", delay: ".6s" },
  { x: 360, y: 260, r: 6, label: "Book notes", delay: "1.1s" },
  { x: 300, y: 70, r: 5, label: "Habits", delay: ".3s" },
  { x: 480, y: 130, r: 8, label: "System design", delay: ".9s" },
  { x: 520, y: 310, r: 6, label: "Travel list", delay: "1.4s" },
  { x: 430, y: 400, r: 5, label: "AI plan", delay: ".2s" },
  { x: 170, y: 420, r: 6, label: "Weekly review", delay: "1.7s" },
];
const EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [1, 3], [2, 4], [4, 5], [2, 6], [0, 7], [7, 6], [3, 4], [0, 2],
];

function Constellation() {
  return (
    <svg viewBox="0 0 620 480" className="w-full h-auto" role="img" aria-label="A constellation of connected memories">
      <defs>
        <linearGradient id="node-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d4bd8" />
          <stop offset=".6" stopColor="#b04bd8" />
          <stop offset="1" stopColor="#e8a13a" />
        </linearGradient>
      </defs>
      {EDGES.map(([a, b], i) => (
        <line
          key={i}
          x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
          stroke="var(--iris)" strokeOpacity="0.35" strokeWidth="1.4" strokeDasharray="3 5"
        />
      ))}
      {NODES.map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r={n.r + 9} fill="var(--glow)" style={{ animation: `pulse-node 3.2s ease-in-out ${n.delay} infinite` }} />
          <circle cx={n.x} cy={n.y} r={n.r} fill="url(#node-grad)" />
          <text x={n.x} y={n.y - n.r - 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--muted)">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

const FEATURES = [
  { icon: BookOpenText, title: "Capture anything", body: "Notes, ideas, meeting summaries and links — saved as memories in seconds, tagged and pinned the way you think." },
  { icon: MessageSquareQuote, title: "Ask, don't search", body: "Chat in natural language. MindOS retrieves the relevant chunks of your knowledge and answers with citations." },
  { icon: Search, title: "Semantic search", body: "RAG-powered retrieval over chunked, embedded memories — find the note even when you forget its exact words." },
  { icon: FileUp, title: "Upload documents", body: "Drop in .txt or .md files; they are chunked and embedded instantly, ready to be questioned." },
  { icon: Network, title: "See your knowledge", body: "Insights map your tags, their co-occurrence and your capture rhythm over time — a portrait of your mind." },
  { icon: BellRing, title: "Gentle reminders", body: "Attach reminders to what matters and resurface memories before they fade." },
];

const RAG_STEPS = [
  { step: "01", title: "Chunk", body: "Every memory is split into overlapping, sentence-aware chunks — the unit of retrieval." },
  { step: "02", title: "Embed", body: "Each chunk becomes a TF-IDF vector stored in Postgres. No external AI key needed." },
  { step: "03", title: "Retrieve", body: "Your question is embedded too; cosine similarity finds the top-k most relevant chunks." },
  { step: "04", title: "Answer with citations", body: "Retrieved chunks augment the answer — extractive by default, Gemini-fluent when a key is set." },
];

export default function HomePage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function tryDemo() {
    setBusy(true);
    setError("");
    try {
      await demoLogin();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen relative overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="pointer-events-none absolute -top-52 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full blur-3xl opacity-70"
        style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }} />

      <header className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-6 flex items-center justify-between">
        <Logo />
        <nav className="flex items-center gap-3 sm:gap-5">
          <a href="#how" className="hidden sm:inline font-medium" style={{ color: "var(--muted)" }}>How it works</a>
          <a href="#features" className="hidden sm:inline font-medium" style={{ color: "var(--muted)" }}>Features</a>
          <ThemeToggle />
          <Link href="/login" className="font-semibold">Sign in</Link>
          <Link href="/signup" className="btn-primary !py-2.5 !px-5 hidden sm:inline-flex">Get started</Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 pt-10 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-rise">
          <p className="eyebrow mb-5">AI-powered knowledge repository</p>
          <h1 className="font-display text-[52px] sm:text-7xl font-semibold leading-[1.02]">
            Your mind,
            <br />
            <span className="grad-text">beautifully</span>
            <br />
            remembered.
          </h1>
          <p className="mt-7 text-lg sm:text-xl leading-relaxed max-w-xl" style={{ color: "var(--muted)" }}>
            MindOS is a second brain that actually answers back. Save what you
            learn, then ask questions in plain language — every answer is
            retrieved from your own memories and cites its sources.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <button onClick={tryDemo} disabled={busy} className="btn-primary text-base">
              <Sparkles size={19} />
              {busy ? "Opening demo…" : "Try the live demo"}
            </button>
            <Link href="/signup" className="btn-ghost text-base">
              Create free account <ArrowRight size={18} />
            </Link>
          </div>
          <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
            Demo: {DEMO.email} / {DEMO.password} · pre-loaded knowledge base · no card, ever.
          </p>
          {error && <p className="mt-3 text-sm font-medium" style={{ color: "var(--danger)" }}>{error}</p>}

          <div className="mt-10 flex flex-wrap gap-2.5">
            {["RAG pipeline", "Cited answers", "Chunked embeddings", "Neon Postgres", "Vercel free tier"].map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
        </div>

        <div className="relative animate-rise" style={{ animationDelay: ".15s" }}>
          <div className="card p-4 sm:p-6">
            <Constellation />
            <div className="flex items-center justify-between px-2 pb-1 text-sm" style={{ color: "var(--muted)" }}>
              <span className="inline-flex items-center gap-2"><BrainCircuit size={16} style={{ color: "var(--iris)" }} /> 9 memories · 23 tags · connected</span>
              <span className="inline-flex items-center gap-1.5"><Pin size={14} style={{ color: "var(--spark)" }} /> 3 pinned</span>
            </div>
          </div>
          <div className="card-soft absolute -bottom-7 -left-3 sm:-left-8 px-5 py-4 max-w-[300px] animate-floaty shadow-xl">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--iris)" }}>You asked</p>
            <p className="mt-1 font-medium text-[15px]">“What do I know about Kafka?”</p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              Consumer groups, partitions and offsets… <span style={{ color: "var(--iris)" }}>[Java interview prep]</span>
            </p>
          </div>
        </div>
      </section>

      {/* How RAG works */}
      <section id="how" className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-20">
        <p className="eyebrow text-center">Under the hood</p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-center mt-3">
          A real <span className="grad-text">RAG pipeline</span>, self-contained
        </h2>
        <p className="text-center mt-4 max-w-2xl mx-auto" style={{ color: "var(--muted)" }}>
          The Placement 360 architecture — chunking, embeddings, top-k vector
          retrieval, augmented generation — implemented end-to-end on free
          tiers, ready to swap in hosted embeddings and a vector database.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {RAG_STEPS.map((s, i) => (
            <div key={s.step} className="card-soft p-7 relative overflow-hidden">
              <span className="font-display text-6xl font-semibold opacity-15 absolute -top-1 right-4">{s.step}</span>
              <h3 className="font-display text-2xl font-semibold relative">{s.title}</h3>
              <p className="mt-3 leading-relaxed relative" style={{ color: "var(--muted)" }}>{s.body}</p>
              {i < RAG_STEPS.length - 1 && (
                <ArrowRight className="absolute bottom-6 right-6 hidden lg:block" size={18} style={{ color: "var(--iris)" }} />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-14">
        <p className="eyebrow text-center">Everything in one vault</p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-center mt-3">
          Capture. Connect. <span className="grad-text">Recall.</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
          {FEATURES.map((f) => (
            <div key={f.title} className="card-soft p-7 transition hover:-translate-y-1.5 duration-300">
              <span className="inline-flex w-12 h-12 rounded-2xl items-center justify-center"
                style={{ background: "var(--surface-2)", color: "var(--iris)" }}>
                <f.icon size={23} />
              </span>
              <h3 className="font-display text-[22px] font-semibold mt-5">{f.title}</h3>
              <p className="mt-2 leading-relaxed" style={{ color: "var(--muted)" }}>{f.body}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 mt-10">
          <span className="chip"><Tags size={14} /> Tag cloud</span>
          <span className="chip"><Link2 size={14} /> Link capture</span>
          <span className="chip"><Pin size={14} /> Pin favourites</span>
          <span className="chip"><Network size={14} /> Tag co-occurrence graph</span>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 py-20">
        <div className="card p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[560px] h-[320px] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }} />
          <h2 className="font-display text-4xl sm:text-5xl font-semibold relative">
            Stop forgetting what you <span className="grad-text">already know.</span>
          </h2>
          <p className="mt-4 text-lg relative" style={{ color: "var(--muted)" }}>
            Open the demo knowledge base, ask it something, then make it yours.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 relative">
            <button onClick={tryDemo} disabled={busy} className="btn-primary text-base">
              <Sparkles size={19} /> {busy ? "Opening demo…" : "Try the live demo"}
            </button>
            <Link href="/signup" className="btn-ghost text-base">Create free account</Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t" style={{ borderColor: "var(--line)" }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm" style={{ color: "var(--muted)" }}>
          <Logo size={30} />
          <p>MindOS — a Second Brain by Mohammed Arif · Next.js · Neon Postgres · Vercel free tiers</p>
          <p>© {new Date().getFullYear()} MindOS</p>
        </div>
      </footer>
    </main>
  );
}
