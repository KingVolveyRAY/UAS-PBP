"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { DocumentCategory } from "@/lib/constants";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import { formatDate, formatDateTime, formatFileSize } from "@/lib/format";
import { useApp } from "./AppProvider";
import { WordRevealHeading } from "./WordRevealHeading";
import { TeamFooter } from "./TeamFooter";
import { BookmarkIcon, DownloadIcon, PdfIcon, RatingStarIcon } from "./Icons";

export interface DocumentDetailData {
  id: string;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  keywords: string;
  category: DocumentCategory;
  programStudi: string;
  fileName: string;
  fileSize: number;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
  uploader: {
    id: string;
    name: string;
    email: string;
  };
  averageRating: number | null;
  ratingCount: number;
  userRating: number | null;
  isBookmarked: boolean;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: {
      id: string;
      name: string;
      role: "ADMIN" | "USER";
    };
  }>;
}

export function DocumentDetailClient({
  initialDocument,
}: {
  initialDocument: DocumentDetailData;
}) {
  const router = useRouter();
  const { locale, user, t } = useApp();

  const [doc, setDoc] = useState<DocumentDetailData>(initialDocument);
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const viewRecordedRef = useRef(false);

  useEffect(() => {
    if (viewRecordedRef.current) return;
    viewRecordedRef.current = true;

    fetch(`/api/documents/${doc.id}?recordView=1`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { document?: DocumentDetailData } | null) => {
        if (data?.document) {
          setDoc(data.document);
        }
      })
      .catch(() => {
        // Ignore view-counter sync failure
      });
  }, [doc.id]);

  async function handleToggleBookmark() {
    if (!user) {
      router.push("/auth");
      return;
    }
    if (bookmarkBusy) return;
    setBookmarkBusy(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/bookmark`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { bookmarked: boolean };
        setDoc((prev) => ({ ...prev, isBookmarked: data.bookmarked }));
      }
    } finally {
      setBookmarkBusy(false);
    }
  }

  async function handleRate(value: number) {
    if (!user) {
      router.push("/auth");
      return;
    }
    if (ratingBusy) return;
    setRatingBusy(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          averageRating: number | null;
          ratingCount: number;
          userRating: number;
        };
        setDoc((prev) => ({
          ...prev,
          averageRating: data.averageRating,
          ratingCount: data.ratingCount,
          userRating: data.userRating,
        }));
      }
    } finally {
      setRatingBusy(false);
    }
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/auth");
      return;
    }
    const content = commentText.trim();
    if (content.length < 2) {
      setCommentError(
        locale === "id"
          ? "Komentar minimal 2 karakter."
          : "Comment must be at least 2 characters."
      );
      return;
    }

    setCommentBusy(true);
    setCommentError(null);
    try {
      const res = await fetch(`/api/documents/${doc.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as {
        comment?: DocumentDetailData["comments"][number];
        error?: string;
      };
      if (!res.ok || !data.comment) {
        setCommentError(data.error || "Gagal mengirim komentar.");
        return;
      }
      setDoc((prev) => ({
        ...prev,
        comments: [data.comment!, ...prev.comments],
      }));
      setCommentText("");
    } catch {
      setCommentError("Gagal mengirim komentar.");
    } finally {
      setCommentBusy(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    const res = await fetch(
      `/api/documents/${doc.id}/comments?commentId=${encodeURIComponent(commentId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setDoc((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));
    }
  }

  const keywordList = doc.keywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const categoryLabel = CATEGORY_LABELS[locale][doc.category] || doc.category;
  const programLabel = PRODI_LABELS[locale][doc.programStudi] || doc.programStudi;
  const activeStarPreview = hoverStar ?? doc.userRating ?? 0;

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] px-4 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] text-sm font-medium text-[var(--md-on-surface)] transition-colors"
          >
            &larr; {t.detail.backToCatalog}
          </Link>
        </div>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3.5 py-1 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] text-xs font-semibold">
              {categoryLabel}
            </span>
            <span className="px-3 py-1 rounded-lg bg-[var(--md-surface-high)] text-[var(--md-on-surface-variant)] text-xs font-semibold">
              {programLabel}
            </span>
            <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--md-surface-container)] text-[var(--md-on-surface)]">
              {doc.year}
            </span>
          </div>

          <WordRevealHeading
            as="h1"
            eager
            text={doc.title}
            className="font-serif text-2xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-tight text-[var(--md-on-surface)] max-w-4xl"
          />

          <p className="mt-3 text-base sm:text-lg font-medium text-[var(--md-on-surface-variant)]">
            {doc.authors}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Main Column: PDF Reader & Abstract */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[var(--md-surface-high)] border-b border-[var(--md-outline-variant)]/70">
                <div className="flex items-center gap-2 min-w-0">
                  <PdfIcon className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
                  <span className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                    {t.detail.previewTitle}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/api/documents/${doc.id}/file`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[40px] px-3.5 rounded-full bg-[var(--md-surface)] hover:bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] transition-colors"
                  >
                    {t.detail.openNewTab}
                  </a>
                  <a
                    href={`/api/documents/${doc.id}/file?download=1`}
                    onClick={() =>
                      setDoc((prev) => ({ ...prev, downloadCount: prev.downloadCount + 1 }))
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold hover:opacity-92 transition-opacity"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>{t.detail.downloadPdf}</span>
                  </a>
                </div>
              </div>

              <div className="bg-[var(--md-surface-low)] p-2 sm:p-3">
                <iframe
                  src={`/api/documents/${doc.id}/file#view=FitH`}
                  title={`${t.detail.previewTitle}: ${doc.title}`}
                  className="w-full h-[460px] sm:h-[640px] rounded-2xl border border-[var(--md-outline-variant)]/60 bg-white"
                />
              </div>
            </motion.section>

            {/* Abstract & Keywords */}
            <section className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-6">
              <h2 className="font-serif text-2xl font-semibold text-[var(--md-on-surface)] mb-3">
                {t.detail.abstract}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[var(--md-on-surface-variant)] whitespace-pre-line">
                {doc.abstract}
              </p>

              <div className="mt-6 pt-5 border-t border-[var(--md-outline-variant)]/60">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--md-on-surface-variant)] mb-2.5">
                  {t.detail.keywords}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {keywordList.map((kw) => (
                    <span
                      key={kw}
                      className="px-3 py-1 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 text-xs font-medium text-[var(--md-on-surface)]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Reader Comments */}
            <section className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-6">
              <h2 className="font-serif text-2xl font-semibold text-[var(--md-on-surface)] mb-4">
                {t.detail.commentsTitle} ({doc.comments.length})
              </h2>

              {user ? (
                <form onSubmit={handleSubmitComment} className="mb-6 flex flex-col gap-3">
                  <label htmlFor="comment-box" className="sr-only">
                    {t.detail.commentPlaceholder}
                  </label>
                  <textarea
                    id="comment-box"
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.detail.commentPlaceholder}
                    className="w-full rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] p-3.5 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/70"
                  />
                  {commentError ? (
                    <p role="alert" className="text-xs font-medium text-[var(--md-error)]">
                      {commentError}
                    </p>
                  ) : null}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={commentBusy}
                      className="min-h-[44px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 disabled:opacity-50 transition-opacity cursor-pointer"
                    >
                      {t.detail.sendComment}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mb-6 rounded-2xl bg-[var(--md-surface-container)] p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[var(--md-on-surface-variant)]">
                    {t.detail.signInToRate}
                  </p>
                  <Link
                    href="/auth"
                    className="inline-flex items-center min-h-[40px] px-4 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold"
                  >
                    {t.nav.login}
                  </Link>
                </div>
              )}

              {doc.comments.length === 0 ? (
                <p className="text-sm text-[var(--md-on-surface-variant)] py-3">
                  {t.detail.noComments}
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {doc.comments.map((comment) => {
                    const canDelete =
                      user && (user.id === comment.user.id || user.role === "ADMIN");
                    return (
                      <div
                        key={comment.id}
                        className="rounded-2xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/60 p-4"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                              {comment.user.name}
                            </span>
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]">
                              {comment.user.role}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs text-[var(--md-on-surface-variant)]">
                              {formatDateTime(comment.createdAt, locale)}
                            </span>
                            {canDelete ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment.id)}
                                className="min-h-[32px] px-2.5 rounded-full text-xs font-semibold text-[var(--md-error)] hover:bg-[var(--md-error-container)] transition-colors cursor-pointer"
                              >
                                {t.detail.deleteComment}
                              </button>
                            ) : null}
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-[var(--md-on-surface-variant)]">
                          {comment.content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: Metadata, Bookmark & Rating */}
          <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-24">
            {/* Bookmark & Download Actions */}
            <div className="rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 p-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleToggleBookmark}
                disabled={bookmarkBusy}
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  doc.isBookmarked
                    ? "bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)]"
                    : "bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface)]"
                }`}
              >
                <BookmarkIcon className="w-4 h-4" filled={doc.isBookmarked} />
                <span>
                  {doc.isBookmarked ? t.detail.bookmarkedAction : t.detail.bookmarkAction}
                </span>
              </button>

              <a
                href={`/api/documents/${doc.id}/file?download=1`}
                onClick={() =>
                  setDoc((prev) => ({ ...prev, downloadCount: prev.downloadCount + 1 }))
                }
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 transition-opacity"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>{t.detail.downloadPdf}</span>
              </a>
            </div>

            {/* Rating Card */}
            <div className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-5">
              <h2 className="font-serif text-xl font-semibold text-[var(--md-on-surface)] mb-2">
                {t.detail.ratingTitle}
              </h2>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="font-mono text-2xl font-bold text-[var(--md-on-surface)]">
                  {doc.averageRating ?? "-"}
                </span>
                <span className="text-xs text-[var(--md-on-surface-variant)]">
                  / 5 ({doc.ratingCount} {t.detail.ratingsCount})
                </span>
              </div>

              <div className="flex items-center gap-1" role="group" aria-label={t.detail.yourRating}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    disabled={ratingBusy}
                    onMouseEnter={() => setHoverStar(star)}
                    onMouseLeave={() => setHoverStar(null)}
                    onClick={() => handleRate(star)}
                    aria-label={`${star} / 5`}
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full hover:bg-[var(--md-surface-container)] transition-colors cursor-pointer"
                  >
                    <RatingStarIcon
                      className={`w-6 h-6 ${
                        star <= activeStarPreview
                          ? "text-[var(--md-tertiary)]"
                          : "text-[var(--md-outline)]"
                      }`}
                      filled={star <= activeStarPreview}
                    />
                  </button>
                ))}
              </div>
              {doc.userRating ? (
                <p className="mt-1.5 text-xs font-medium text-[var(--md-primary)]">
                  {t.detail.yourRating}: {doc.userRating}/5
                </p>
              ) : null}
            </div>

            {/* Bibliographic Details */}
            <div className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-5">
              <h2 className="font-serif text-xl font-semibold text-[var(--md-on-surface)] mb-4">
                {t.detail.metadata}
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.detail.category}</dt>
                  <dd className="font-semibold text-right">{categoryLabel}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.detail.program}</dt>
                  <dd className="font-semibold text-right">{programLabel}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.detail.year}</dt>
                  <dd className="font-mono font-semibold text-right">{doc.year}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.detail.uploader}</dt>
                  <dd className="font-semibold text-right">{doc.uploader.name}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.detail.fileSize}</dt>
                  <dd className="font-mono text-right">{formatFileSize(doc.fileSize)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--md-outline-variant)]/50 pb-2">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.card.views}</dt>
                  <dd className="font-mono text-right">{doc.viewCount}</dd>
                </div>
                <div className="flex justify-between gap-4 pb-1">
                  <dt className="text-[var(--md-on-surface-variant)]">{t.card.downloads}</dt>
                  <dd className="font-mono text-right">{doc.downloadCount}</dd>
                </div>
              </dl>
              <p className="mt-4 text-xs text-[var(--md-on-surface-variant)]">
                {formatDate(doc.createdAt, locale)}
              </p>
            </div>
          </aside>
        </div>
      </main>

      <TeamFooter />
    </>
  );
}
