"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { FST_PROGRAMS } from "@/lib/constants";
import { PRODI_LABELS } from "@/lib/i18n";
import { useApp, type AuthUserState } from "@/components/AppProvider";
import { WordRevealHeading } from "@/components/WordRevealHeading";
import { TeamFooter } from "@/components/TeamFooter";

export default function AuthPage() {
  const router = useRouter();
  const { locale, setUser, t } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [programStudi, setProgramStudi] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, programStudi: programStudi || undefined };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: AuthUserState;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Autentikasi gagal.");
        return;
      }

      setUser(data.user);
      router.push(data.user.role === "ADMIN" ? "/manage" : "/");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(demoEmail: string, demoPassword: string) {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Editorial Intro + Local Demo Accounts */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <WordRevealHeading
              as="h1"
              eager
              text={mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}
              className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--md-on-surface)] leading-tight"
            />
            <p className="text-sm sm:text-base leading-relaxed text-[var(--md-on-surface-variant)]">
              {mode === "login" ? t.auth.loginSubtitle : t.auth.registerSubtitle}
            </p>

            <div className="rounded-[22px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 p-5 flex flex-col gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--md-primary)]">
                {t.auth.demoHintTitle}
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount("admin@fst.ac.id", "AdminFST2026!")}
                  className="text-left rounded-xl bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/70 p-3 min-h-[44px] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Muhammad Rayhan Ramadhan</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
                      {t.auth.demoAdmin}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--md-on-surface-variant)]">
                    admin@fst.ac.id / AdminFST2026!
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemoAccount("azaz@fst.ac.id", "MahasiswaFST2026!")}
                  className="text-left rounded-xl bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/70 p-3 min-h-[44px] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Azaz Muzahanahiban</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]">
                      {t.auth.demoUser}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--md-on-surface-variant)]">
                    azaz@fst.ac.id / MahasiswaFST2026!
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemoAccount("adelia@fst.ac.id", "MahasiswaFST2026!")}
                  className="text-left rounded-xl bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/70 p-3 min-h-[44px] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Adelia Dheanty</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]">
                      {t.auth.demoUser}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--md-on-surface-variant)]">
                    adelia@fst.ac.id / MahasiswaFST2026!
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Form Surface */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 rounded-[28px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/80 p-6 sm:p-8 md-elevation-1"
          >
            {/* Segmented Mode Tabs */}
            <div
              role="tablist"
              className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-[var(--md-surface-container)] mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`min-h-[44px] rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-[var(--md-primary)] text-[var(--md-on-primary)]"
                    : "text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]"
                }`}
              >
                {t.nav.login}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`min-h-[44px] rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-[var(--md-primary)] text-[var(--md-on-primary)]"
                    : "text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]"
                }`}
              >
                {t.nav.register}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "register" ? (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="auth-name" className="text-sm font-semibold">
                    {t.auth.name}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm text-[var(--md-on-surface)]"
                  />
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-email" className="text-sm font-semibold">
                  {t.auth.email}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm text-[var(--md-on-surface)]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-password" className="text-sm font-semibold">
                  {t.auth.password}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm text-[var(--md-on-surface)]"
                />
              </div>

              {mode === "register" ? (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="auth-prodi" className="text-sm font-semibold">
                    {t.auth.programStudi}
                  </label>
                  <select
                    id="auth-prodi"
                    value={programStudi}
                    onChange={(e) => setProgramStudi(e.target.value)}
                    className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm text-[var(--md-on-surface)]"
                  >
                    <option value="">-</option>
                    {FST_PROGRAMS.map((prodi) => (
                      <option key={prodi} value={prodi}>
                        {PRODI_LABELS[locale][prodi] || prodi}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {error ? (
                <div
                  role="alert"
                  className="rounded-xl bg-[var(--md-error-container)] text-[var(--md-on-error-container)] px-4 py-3 text-sm font-medium"
                >
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 min-h-[48px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 disabled:opacity-50 transition-opacity cursor-pointer"
              >
                {loading
                  ? "..."
                  : mode === "login"
                  ? t.auth.submitLogin
                  : t.auth.submitRegister}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError(null);
                }}
                className="min-h-[44px] text-sm font-medium text-[var(--md-primary)] hover:underline cursor-pointer"
              >
                {mode === "login" ? t.auth.switchToRegister : t.auth.switchToLogin}
              </button>
            </form>
          </motion.section>
        </div>
      </main>

      <TeamFooter />
    </>
  );
}
