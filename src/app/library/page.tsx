"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import type { DocumentCardItem } from "@/lib/documents";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { useApp } from "@/components/AppProvider";
import { WordRevealHeading } from "@/components/WordRevealHeading";
import { DocumentCard } from "@/components/DocumentCard";
import { TeamFooter } from "@/components/TeamFooter";
import { BookmarkIcon, HistoryIcon } from "@/components/Icons";
import type { DocumentCategory } from "@/lib/constants";

interface LibraryResponse {
  bookmarks: Array<{
    bookmarkId: string;
    savedAt: string;
    document: DocumentCardItem;
  }>;
  history: Array<{
    id: string;
    action: string;
    accessedAt: string;
    document: {
      id: string;
      title: string;
      authors: string;
      year: number;
      category: DocumentCategory;
      programStudi: string;
      fileSize: number;
    };
  }>;
}

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 360, damping: 28 };

export default function LibraryPage() {
  const { locale, user, t } = useApp();
  const [tab, setTab] = useState<"bookmarks" | "history">("bookmarks");
  const [data, setData] = useState<LibraryResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState<string | null>(null);

  const loadLibrary = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/library", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed");
      }
      const json = (await res.json()) as LibraryResponse;
      setData(json);
    } catch {
      setError(t.states.errorTitle);
    } finally {
      setLoading(false);
    }
  }, [user, t.states.errorTitle]);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [tab, data]);

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 min-h-[65vh]">
        <header className="mb-8">
          <WordRevealHeading
            as="h1"
            eager
            text={t.library.heading}
            className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--md-on-surface)]"
          />
          <p className="mt-2.5 text-base text-[var(--md-on-surface-variant)] max-w-2xl">
            {t.library.subtitle}
          </p>
        </header>

        {!user ? (
          <div className="rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 p-8 text-center max-w-xl md-elevation-1">
            <p className="text-base text-[var(--md-on-surface-variant)] mb-5">
              {t.library.loginRequired}
            </p>
            <Link
              href="/auth"
              className="inline-flex items-center min-h-[46px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold"
            >
              {t.nav.login}
            </Link>
          </div>
        ) : (
          <>
            <div className="inline-flex flex-wrap gap-2 p-1.5 rounded-full bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 mb-7">
              {(
                [
                  {
                    key: "bookmarks" as const,
                    label: `${t.library.bookmarksTab} (${data?.bookmarks.length ?? 0})`,
                    icon: <BookmarkIcon className="w-4 h-4" filled={tab === "bookmarks"} />,
                  },
                  {
                    key: "history" as const,
                    label: `${t.library.historyTab} (${data?.history.length ?? 0})`,
                    icon: <HistoryIcon className="w-4 h-4" />,
                  },
                ]
              ).map((item) => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`relative z-10 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-semibold transition-[color] duration-200 cursor-pointer ${
                      active
                        ? "text-[var(--md-on-primary)]"
                        : "text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="library-tab-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--md-primary)] md-elevation-1"
                      />
                    ) : null}
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[0, 1].map((slot) => (
                  <div
                    key={slot}
                    className="h-52 rounded-[20px] bg-[var(--md-surface-container)] animate-pulse"
                  />
                ))}
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-[24px] bg-[var(--md-error-container)] text-[var(--md-on-error-container)] p-6 flex items-center justify-between gap-4"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={loadLibrary}
                  className="min-h-[44px] px-5 rounded-full bg-[var(--md-error)] text-[var(--md-on-error)] text-sm font-semibold cursor-pointer"
                >
                  {t.states.retry}
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {tab === "bookmarks" ? (
                  <motion.div
                    key="tab-bookmarks"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {data && data.bookmarks.length > 0 ? (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                        {data.bookmarks.map((item, idx) => (
                          <DocumentCard
                            key={item.bookmarkId}
                            document={item.document}
                            index={idx}
                            onBookmarkChanged={(docId, bookmarked) => {
                              if (!bookmarked) {
                                setData((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        bookmarks: prev.bookmarks.filter(
                                          (b) => b.document.id !== docId
                                        ),
                                      }
                                    : prev
                                );
                              }
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-10 text-center">
                        <p className="text-base text-[var(--md-on-surface-variant)] mb-4">
                          {t.library.emptyBookmarks}
                        </p>
                        <Link
                          href="/"
                          className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold"
                        >
                          {t.hero.browseAll}
                        </Link>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="tab-history"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {data && data.history.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {data.history.map((entry, idx) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -2 }}
                            transition={{
                              ...SPRING_SNAPPY,
                              delay: Math.min(idx * 0.04, 0.2),
                            }}
                            className="rounded-[20px] bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/75 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 md-card-interactive transition-[background-color,box-shadow] duration-200"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    entry.action === "DOWNLOAD"
                                      ? "bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)]"
                                      : "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
                                  }`}
                                >
                                  {entry.action === "DOWNLOAD"
                                    ? t.library.actionDownload
                                    : t.library.actionView}
                                </span>
                                <span className="text-xs text-[var(--md-on-surface-variant)]">
                                  {CATEGORY_LABELS[locale][entry.document.category]} |{" "}
                                  {PRODI_LABELS[locale][entry.document.programStudi] ||
                                    entry.document.programStudi}
                                </span>
                                <span className="font-mono text-xs text-[var(--md-on-surface-variant)]">
                                  {formatFileSize(entry.document.fileSize)}
                                </span>
                              </div>
                              <Link
                                href={`/documents/${entry.document.id}`}
                                className="font-serif text-lg font-semibold text-[var(--md-on-surface)] hover:text-[var(--md-primary)] transition-[color] duration-200"
                              >
                                {entry.document.title}
                              </Link>
                              <p className="text-xs text-[var(--md-on-surface-variant)] mt-1">
                                {entry.document.authors} ({entry.document.year})
                              </p>
                            </div>
                            <div className="flex sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                              <span className="text-xs text-[var(--md-on-surface-variant)]">
                                {formatDateTime(entry.accessedAt, locale)}
                              </span>
                              <Link
                                href={`/documents/${entry.document.id}`}
                                className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] text-xs font-semibold text-[var(--md-on-surface)] transition-[background-color] duration-200"
                              >
                                {t.card.readPdf}
                              </Link>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-10 text-center">
                        <p className="text-base text-[var(--md-on-surface-variant)] mb-4">
                          {t.library.emptyHistory}
                        </p>
                        <Link
                          href="/"
                          className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold"
                        >
                          {t.hero.browseAll}
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </>
        )}
      </main>

      <TeamFooter />
    </>
  );
}
