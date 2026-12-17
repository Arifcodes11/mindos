"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { api, demoLogin, DEMO, type AuthUser } from "@/lib/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!isLogin && password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!isLogin && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await api<{ user: AuthUser }>(isLogin ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  async function tryDemo() {
    setError("");
    setBusy(true);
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
      <div
        className="pointer-events-none absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full blur-3xl opacity-60"
        style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }}
      />
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-6 max-w-6xl mx-auto w-full">
        <Link href="/" aria-label="MindOS home">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pb-20 pt-4 grid lg:grid-cols-2 gap-14 items-center">
        <div className="animate-rise">
          <p className="eyebrow mb-4">Your second brain</p>
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[1.05]">
            {isLogin ? (
              <>Welcome back to your <span className="grad-text">mind.</span></>
            ) : (
              <>Start remembering <span className="grad-text">everything.</span></>
            )}
          </h1>
          <p className="mt-6 text-lg leading-relaxed" style={{ color: "var(--muted)" }}>
            Capture notes, ideas and documents — then ask questions in natural
            language and get answers retrieved from your own knowledge, with
            citations. Free forever on the demo tier, no card required.
          </p>
          <ul className="mt-8 space-y-3" style={{ color: "var(--muted)" }}>
            {[
              "Chunked, embedded, searchable the moment you save",
              "Cited answers — always traceable to your memories",
              "Private by design: your vault is yours alone",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <Sparkles size={18} className="shrink-0 mt-0.5" style={{ color: "var(--spark)" }} />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-8 sm:p-10 animate-rise" style={{ animationDelay: "0.12s" }}>
          <h2 className="font-display text-3xl font-semibold">
            {isLogin ? "Sign in" : "Create your account"}
          </h2>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {isLogin ? (
              <>New here? <Link href="/signup" className="font-semibold underline" style={{ color: "var(--iris)" }}>Create a free account</Link></>
            ) : (
              <>Already have an account? <Link href="/login" className="font-semibold underline" style={{ color: "var(--iris)" }}>Sign in</Link></>
            )}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-semibold mb-1.5">Full name</label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Mohammed Arif" required autoComplete="name" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold mb-1.5">Email</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold mb-1.5">Password</label>
              <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isLogin ? "Your password" : "At least 8 characters"} required autoComplete={isLogin ? "current-password" : "new-password"} />
            </div>
            {!isLogin && (
              <div>
                <label htmlFor="confirm" className="block text-sm font-semibold mb-1.5">Confirm password</label>
                <input id="confirm" type="password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat your password" required autoComplete="new-password" />
              </div>
            )}
            {error && (
              <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ background: "rgba(201,58,74,.12)", color: "var(--danger)", border: "1px solid rgba(201,58,74,.35)" }}>
                {error}
              </div>
            )}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
              {!busy && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <span className="flex-1 h-px" style={{ background: "var(--line)" }} />
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--muted)" }}>or</span>
            <span className="flex-1 h-px" style={{ background: "var(--line)" }} />
          </div>

          <button onClick={tryDemo} disabled={busy} className="btn-ghost w-full">
            <Sparkles size={18} style={{ color: "var(--spark)" }} />
            Explore the live demo
          </button>
          <p className="mt-3 text-center text-xs" style={{ color: "var(--muted)" }}>
            Demo account {DEMO.email} / {DEMO.password} — pre-loaded with a sample knowledge base.
          </p>
        </div>
      </section>
    </main>
  );
}
