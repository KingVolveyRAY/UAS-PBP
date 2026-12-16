"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import {
  DOCUMENT_CATEGORIES,
  FST_PROGRAMS,
  type DocumentCategory,
} from "@/lib/constants";
import type { DocumentCardItem } from "@/lib/documents";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import { formatFileSize } from "@/lib/format";
import { useApp } from "@/components/AppProvider";
import { WordRevealHeading } from "@/components/WordRevealHeading";
import { TeamFooter } from "@/components/TeamFooter";

export default function ManagePage() {
  const { locale, user, authReady, t } = useApp();

  const [docs, setDocs] = useState<DocumentCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [category, setCategory] = useState<DocumentCategory>("JURNAL");
  const [programStudi, setProgramStudi] = useState<string>(FST_PROGRAMS[0]);
  const [keywords, setKeywords] = useState("");
  const [abstract, setAbstract] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<DocumentCardItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchManagedDocs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);
    try {
      const scopeQuery = user.role === "ADMIN" ? "&scope=all" : "";
      const res = await fetch(`/api/documents?mine=true&limit=24${scopeQuery}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as { items: DocumentCardItem[] };
      setDocs(json.items);
    } catch {
      setLoadError(t.states.errorTitle);
    } finally {
      setLoading(false);
    }
  }, [user, t.states.errorTitle]);

  useEffect(() => {
    if (!authReady || !user) return;
    const controller = new AbortController();
    const scopeQuery = user.role === "ADMIN" ? "&scope=all" : "";
    fetch(`/api/documents?mine=true&limit=24${scopeQuery}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json() as Promise<{ items: DocumentCardItem[] }>;
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setDocs(json.items);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) setLoadError(t.states.errorTitle);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [authReady, user, t.states.errorTitle]);

  useEffect(() => {
    if (!deleteTarget) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDeleteTarget(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAuthors("");
    setYear(String(new Date().getFullYear()));
    setCategory("JURNAL");
    setProgramStudi(FST_PROGRAMS[0]);
    setKeywords("");
    setAbstract("");
    setFile(null);
    setFileInputKey((k) => k + 1);
  }

  function startEdit(doc: DocumentCardItem) {
    setEditingId(doc.id);
    setTitle(doc.title);
    setAuthors(doc.authors);
    setYear(String(doc.year));
    setCategory(doc.category);
    setProgramStudi(doc.programStudi);
    setKeywords(doc.keywords);
    setAbstract(doc.abstract);
    setFile(null);
    setFileInputKey((k) => k + 1);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.set("title", title);
      fd.set("authors", authors);
      fd.set("year", year);
      fd.set("category", category);
      fd.set("programStudi", programStudi);
      fd.set("keywords", keywords);
      fd.set("abstract", abstract);
      if (file) {
        fd.set("file", file);
      }

      const url = editingId ? `/api/documents/${editingId}` : "/api/documents";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, { method, body: fd });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({ type: "err", msg: data.error || "Gagal menyimpan dokumen." });
        return;
      }

      setFeedback({
        type: "ok",
        msg: editingId
          ? locale === "id"
            ? "Metadata dokumen berhasil diperbarui."
            : "Document metadata updated successfully."
          : locale === "id"
          ? "Dokumen PDF berhasil diterbitkan ke repositori."
          : "PDF document published to the repository.",
      });
      resetForm();
      await fetchManagedDocs();
    } catch {
      setFeedback({ type: "err", msg: "Kesalahan jaringan saat mengunggah." });
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDeleteDoc() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/documents/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
        if (editingId === deleteTarget.id) {
          resetForm();
        }
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 min-h-[65vh]">
        <header className="mb-8">
          <WordRevealHeading
            as="h1"
            eager
            text={t.manage.heading}
            className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--md-on-surface)]"
          />
          <p className="mt-2.5 text-base text-[var(--md-on-surface-variant)] max-w-2xl">
            {t.manage.subtitle}
          </p>
        </header>

        {!authReady ? (
          <div className="space-y-3">
            {[0, 1, 2].map((s) => (
              <div
                key={s}
                className="h-32 rounded-[20px] bg-[var(--md-surface-container)] animate-pulse"
              />
            ))}
          </div>
        ) : !user ? (
          <div className="rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 p-8 text-center max-w-xl">
            <p className="text-base text-[var(--md-on-surface-variant)] mb-5">
              {t.auth.loginSubtitle}
            </p>
            <Link
              href="/auth"
              prefetch={false}
              className="inline-flex items-center min-h-[46px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold"
            >
              {t.nav.login}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Upload / Edit Form */}
            <section className="lg:col-span-5 rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/80 p-6 md-elevation-1">
              <h2 className="font-serif text-2xl font-semibold text-[var(--md-on-surface)] mb-4">
                {editingId ? t.manage.editHeading : t.manage.uploadHeading}
              </h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-title" className="text-sm font-semibold">
                    {t.manage.titleLabel}
                  </label>
                  <input
                    id="doc-title"
                    type="text"
                    required
                    minLength={4}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-authors" className="text-sm font-semibold">
                    {t.manage.authorsLabel}
                  </label>
                  <input
                    id="doc-authors"
                    type="text"
                    required
                    minLength={2}
                    value={authors}
                    onChange={(e) => setAuthors(e.target.value)}
                    className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="doc-year" className="text-sm font-semibold">
                      {t.manage.yearLabel}
                    </label>
                    <input
                      id="doc-year"
                      type="number"
                      required
                      min={1990}
                      max={new Date().getFullYear() + 1}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="min-h-[46px] px-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label htmlFor="doc-category" className="text-sm font-semibold">
                      {t.manage.categoryLabel}
                    </label>
                    <select
                      id="doc-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                      className="min-h-[46px] px-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                    >
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[locale][cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-prodi" className="text-sm font-semibold">
                    {t.manage.programLabel}
                  </label>
                  <select
                    id="doc-prodi"
                    value={programStudi}
                    onChange={(e) => setProgramStudi(e.target.value)}
                    className="min-h-[46px] px-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                  >
                    {FST_PROGRAMS.map((p) => (
                      <option key={p} value={p}>
                        {PRODI_LABELS[locale][p] || p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-keywords" className="text-sm font-semibold">
                    {t.manage.keywordsLabel}
                  </label>
                  <input
                    id="doc-keywords"
                    type="text"
                    required
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="Machine Learning, Basis Data, Sistem Informasi"
                    className="min-h-[46px] px-4 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-abstract" className="text-sm font-semibold">
                    {t.manage.abstractLabel}
                  </label>
                  <textarea
                    id="doc-abstract"
                    required
                    minLength={20}
                    rows={4}
                    value={abstract}
                    onChange={(e) => setAbstract(e.target.value)}
                    className="p-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="doc-file" className="text-sm font-semibold">
                    {t.manage.pdfFileLabel}
                  </label>
                  <input
                    key={fileInputKey}
                    id="doc-file"
                    type="file"
                    accept="application/pdf,.pdf"
                    required={!editingId}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm file:mr-3 file:min-h-[40px] file:px-4 file:rounded-full file:border-0 file:bg-[var(--md-secondary-container)] file:text-[var(--md-on-secondary-container)] file:font-semibold file:cursor-pointer"
                  />
                  {editingId ? (
                    <span className="text-xs text-[var(--md-on-surface-variant)]">
                      {t.manage.pdfReplaceHint}
                    </span>
                  ) : null}
                </div>

                {feedback ? (
                  <div
                    role="status"
                    className={`rounded-xl px-4 py-3 text-sm font-medium ${
                      feedback.type === "ok"
                        ? "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
                        : "bg-[var(--md-error-container)] text-[var(--md-on-error-container)]"
                    }`}
                  >
                    {feedback.msg}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 min-h-[46px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 active:scale-[0.98] disabled:opacity-50 transition-[opacity,transform] duration-150 cursor-pointer"
                  >
                    {submitting
                      ? "..."
                      : editingId
                      ? t.manage.submitUpdate
                      : t.manage.submitUpload}
                  </button>
                  {editingId ? (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="min-h-[46px] px-5 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] text-sm font-semibold active:scale-95 transition-[background-color,transform] duration-150 cursor-pointer"
                    >
                      {t.manage.cancelEdit}
                    </button>
                  ) : null}
                </div>
              </form>
            </section>

            {/* Managed Documents List */}
            <section className="lg:col-span-7 flex flex-col gap-4">
              <div className="rounded-[20px] bg-[var(--md-surface-container)] px-5 py-4">
                <h2 className="font-serif text-2xl font-semibold text-[var(--md-on-surface)]">
                  {t.manage.myDocsHeading} ({docs.length})
                </h2>
                <p className="text-xs sm:text-sm text-[var(--md-on-surface-variant)] mt-1">
                  {user.role === "ADMIN"
                    ? t.manage.adminScopeNote
                    : t.manage.userScopeNote}
                </p>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((s) => (
                    <div
                      key={s}
                      className="h-32 rounded-[20px] bg-[var(--md-surface-container)] animate-pulse"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <div
                  role="alert"
                  className="rounded-[20px] bg-[var(--md-error-container)] text-[var(--md-on-error-container)] p-5 flex items-center justify-between"
                >
                  <span>{loadError}</span>
                  <button
                    type="button"
                    onClick={() => void fetchManagedDocs()}
                    className="min-h-[40px] px-4 rounded-full bg-[var(--md-error)] text-[var(--md-on-error)] text-xs font-semibold cursor-pointer"
                  >
                    {t.states.retry}
                  </button>
                </div>
              ) : docs.length === 0 ? (
                <div className="rounded-[20px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-8 text-center">
                  <p className="text-sm text-[var(--md-on-surface-variant)]">
                    {t.manage.emptyDocs}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {docs.map((doc) => (
                    <article
                      key={doc.id}
                      className="rounded-[20px] bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 md-card-interactive hover:-translate-y-0.5 transition-[transform,background-color,box-shadow] duration-150"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] text-xs font-semibold">
                            {CATEGORY_LABELS[locale][doc.category]}
                          </span>
                          <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
                            {PRODI_LABELS[locale][doc.programStudi] || doc.programStudi}
                          </span>
                          <span className="font-mono text-xs text-[var(--md-on-surface-variant)]">
                            {doc.year} | {formatFileSize(doc.fileSize)}
                          </span>
                        </div>
                        <Link
                          href={`/documents/${doc.id}`}
                          prefetch={false}
                          className="font-serif text-lg font-semibold text-[var(--md-on-surface)] hover:text-[var(--md-primary)] transition-colors"
                        >
                          {doc.title}
                        </Link>
                        <p className="text-xs text-[var(--md-on-surface-variant)] mt-1">
                          {doc.authors}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(doc)}
                          className="min-h-[44px] px-4 rounded-full bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-[opacity,transform] duration-150 cursor-pointer"
                        >
                          {t.manage.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
                          className="min-h-[44px] px-4 rounded-full bg-[var(--md-error-container)] text-[var(--md-on-error-container)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-[opacity,transform] duration-150 cursor-pointer"
                        >
                          {t.manage.deleteBtn}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Accessible Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget ? (
          <m.div
            key="delete-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setDeleteTarget(null)}
          >
            <m.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="w-full max-w-md rounded-[28px] bg-[var(--md-surface)] border border-[var(--md-outline-variant)] p-6 md-elevation-2"
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                id="delete-dialog-title"
                className="font-serif text-xl font-semibold text-[var(--md-on-surface)]"
              >
                {t.manage.confirmDelete}
              </h3>
              <p className="mt-2 text-sm text-[var(--md-on-surface-variant)] line-clamp-2">
                {deleteTarget.title}
              </p>
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-[44px] px-5 rounded-full bg-[var(--md-surface-container)] text-sm font-semibold active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  {t.manage.cancelEdit}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDeleteDoc}
                  className="min-h-[44px] px-5 rounded-full bg-[var(--md-error)] text-[var(--md-on-error)] text-sm font-semibold disabled:opacity-50 active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  {deleting ? "..." : t.manage.deleteBtn}
                </button>
              </div>
            </m.div>
          </m.div>
        ) : null}
      </AnimatePresence>

      <TeamFooter />
    </>
  );
}
