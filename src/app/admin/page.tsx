"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { WordRevealHeading } from "@/components/WordRevealHeading";
import { TeamFooter } from "@/components/TeamFooter";
import { RefreshIcon, SearchIcon, ShieldIcon } from "@/components/Icons";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  programStudi: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    documents: number;
    comments: number;
  };
}

export default function AdminPage() {
  const { locale, user, authReady, t } = useApp();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchAdminUsers = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(`/api/admin/users?t=${Date.now()}`, {
      cache: "no-store",
      signal,
    });
    if (!res.ok) throw new Error("Failed");
    const json = (await res.json()) as { users: AdminUserRow[] };
    return json.users;
  }, []);

  const syncUsersManually = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;
    setRefreshing(true);
    try {
      const nextUsers = await fetchAdminUsers();
      setUsers(nextUsers);
      setError(null);
    } catch {
      setError(t.states.errorTitle);
    } finally {
      setRefreshing(false);
    }
  }, [user, fetchAdminUsers, t.states.errorTitle]);

  useEffect(() => {
    if (!authReady || !user || user.role !== "ADMIN") return;
    const controller = new AbortController();
    fetchAdminUsers(controller.signal)
      .then((nextUsers) => {
        if (!controller.signal.aborted) {
          setUsers(nextUsers);
          setError(null);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) setError(t.states.errorTitle);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [authReady, user, fetchAdminUsers, t.states.errorTitle]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.programStudi || "").toLowerCase().includes(q)
    );
  }, [users, search]);

  async function updateUserAccess(
    userId: string,
    patch: { role?: "ADMIN" | "USER"; isActive?: boolean }
  ) {
    setBusyId(userId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { user?: AdminUserRow; error?: string };
      if (!res.ok || !json.user) {
        setError(json.error || "Gagal memperbarui hak akses.");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === userId ? json.user! : u)));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 min-h-[65vh]">
        <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--md-primary)] mb-2">
              <ShieldIcon className="w-4 h-4" />
              <span>RBAC Admin &middot; Neon Postgres Live</span>
            </div>
            <WordRevealHeading
              as="h1"
              eager
              text={t.admin.heading}
              className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--md-on-surface)]"
            />
            <p className="mt-2 text-base text-[var(--md-on-surface-variant)] max-w-2xl">
              {t.admin.subtitle}
            </p>
          </div>

          {user?.role === "ADMIN" ? (
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => void syncUsersManually()}
                disabled={refreshing}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)] text-sm font-semibold text-[var(--md-on-surface)] active:scale-95 transition-[background-color,border-color,transform] duration-150 cursor-pointer"
              >
                <RefreshIcon className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
                <span>{locale === "id" ? "Sinkronkan" : "Sync Users"}</span>
              </button>
              <Link
                href="/manage"
                prefetch={false}
                className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold md-elevation-1"
              >
                {t.nav.manage}
              </Link>
            </div>
          ) : null}
        </header>

        {!authReady ? (
          <div className="space-y-3">
            {[0, 1, 2].map((s) => (
              <div
                key={s}
                className="h-20 rounded-[20px] bg-[var(--md-surface-container)] animate-pulse"
              />
            ))}
          </div>
        ) : !user || user.role !== "ADMIN" ? (
          <div className="rounded-[24px] bg-[var(--md-error-container)] text-[var(--md-on-error-container)] p-8 max-w-xl">
            <h2 className="font-serif text-2xl font-semibold mb-2">
              {t.admin.forbiddenTitle}
            </h2>
            <p className="text-sm mb-5">{t.admin.forbiddenBody}</p>
            <Link
              href={user ? "/" : "/auth"}
              prefetch={false}
              className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-[var(--md-error)] text-[var(--md-on-error)] text-sm font-semibold"
            >
              {user ? t.nav.catalog : t.nav.login}
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((s) => (
              <div
                key={s}
                className="h-20 rounded-[20px] bg-[var(--md-surface-container)] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <section className="flex flex-col gap-4">
            {/* Search & Live Summary Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[22px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/80 p-3.5 sm:px-5">
              <div className="flex items-center gap-2.5 flex-1">
                <SearchIcon className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    locale === "id"
                      ? "Cari akun berdasarkan nama, email, atau prodi..."
                      : "Filter accounts by name, email, or study program..."
                  }
                  className="w-full min-h-[40px] bg-transparent text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/75 focus:outline-none"
                />
              </div>
              <div className="font-mono text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] self-start sm:self-auto shrink-0">
                {filteredUsers.length} / {users.length}{" "}
                {locale === "id" ? "akun terdaftar" : "accounts"}
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl bg-[var(--md-error-container)] text-[var(--md-on-error-container)] px-4 py-3 text-sm font-medium"
              >
                {error}
              </div>
            ) : null}

            {/* Mobile Card View (< md) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredUsers.map((row) => (
                <div
                  key={row.id}
                  className="rounded-[20px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/80 p-4 flex flex-col gap-3 md-elevation-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--md-on-surface)] truncate">
                        {row.name}
                      </div>
                      <div className="font-mono text-xs text-[var(--md-on-surface-variant)] truncate">
                        {row.email}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold ${
                        row.role === "ADMIN"
                          ? "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
                          : "bg-[var(--md-surface-container)] text-[var(--md-on-surface)]"
                      }`}
                    >
                      {row.role}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--md-on-surface-variant)]">
                    <span>{row.programStudi || "-"}</span>
                    <span>
                      {row.isActive ? t.admin.active : t.admin.suspended} |{" "}
                      {row._count.documents} docs
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busyId === row.id || row.id === user.id}
                      onClick={() =>
                        updateUserAccess(row.id, {
                          role: row.role === "ADMIN" ? "USER" : "ADMIN",
                        })
                      }
                      className="flex-1 min-h-[44px] px-3 rounded-full bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] text-xs font-semibold disabled:opacity-40 active:scale-95 transition-transform duration-150 cursor-pointer"
                    >
                      {row.role === "ADMIN" ? t.admin.makeUser : t.admin.makeAdmin}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === row.id || row.id === user.id}
                      onClick={() =>
                        updateUserAccess(row.id, { isActive: !row.isActive })
                      }
                      className="flex-1 min-h-[44px] px-3 rounded-full bg-[var(--md-surface-container)] text-xs font-semibold disabled:opacity-40 active:scale-95 transition-transform duration-150 cursor-pointer"
                    >
                      {row.isActive ? t.admin.suspend : t.admin.activate}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table View (md+) */}
            <div className="hidden md:block rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/80 overflow-hidden md-elevation-1">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--md-surface-container)] text-xs uppercase tracking-wider text-[var(--md-on-surface-variant)] border-b border-[var(--md-outline-variant)]/70">
                      <th className="py-3.5 px-5">{t.admin.nameCol}</th>
                      <th className="py-3.5 px-4">{t.admin.emailCol}</th>
                      <th className="py-3.5 px-4">{t.admin.roleCol}</th>
                      <th className="py-3.5 px-4">{t.admin.statusCol}</th>
                      <th className="py-3.5 px-5 text-right">{t.admin.actionsCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--md-outline-variant)]/50 text-sm">
                    {filteredUsers.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-[var(--md-surface-container)]/60 transition-[background-color] duration-150"
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-[var(--md-on-surface)]">
                            {row.name}
                          </div>
                          <div className="text-xs text-[var(--md-on-surface-variant)]">
                            {row.programStudi || "-"} ({row._count.documents} docs)
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">{row.email}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-mono font-semibold ${
                              row.role === "ADMIN"
                                ? "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
                                : "bg-[var(--md-surface-container)] text-[var(--md-on-surface)]"
                            }`}
                          >
                            {row.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                              row.isActive
                                ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                                : "bg-[var(--md-error-container)] text-[var(--md-on-error-container)]"
                            }`}
                          >
                            {row.isActive ? t.admin.active : t.admin.suspended}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyId === row.id || row.id === user.id}
                              onClick={() =>
                                updateUserAccess(row.id, {
                                  role: row.role === "ADMIN" ? "USER" : "ADMIN",
                                })
                              }
                              className="min-h-[40px] px-3.5 rounded-full bg-[var(--md-secondary-container)] hover:bg-[var(--md-primary-container)] text-[var(--md-on-secondary-container)] text-xs font-semibold disabled:opacity-40 active:scale-95 transition-[background-color,transform] duration-150 cursor-pointer"
                            >
                              {row.role === "ADMIN"
                                ? t.admin.makeUser
                                : t.admin.makeAdmin}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id || row.id === user.id}
                              onClick={() =>
                                updateUserAccess(row.id, { isActive: !row.isActive })
                              }
                              className="min-h-[40px] px-3.5 rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface)] hover:bg-[var(--md-surface-container)] text-xs font-semibold disabled:opacity-40 active:scale-95 transition-[background-color,transform] duration-150 cursor-pointer"
                            >
                              {row.isActive ? t.admin.suspend : t.admin.activate}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      <TeamFooter />
    </>
  );
}
