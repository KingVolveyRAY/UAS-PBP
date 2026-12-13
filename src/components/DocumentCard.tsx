"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { DocumentCardItem } from "@/lib/documents";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import { formatFileSize } from "@/lib/format";
import { useApp } from "./AppProvider";
import { BookmarkIcon, DownloadIcon, PdfIcon, RatingStarIcon } from "./Icons";

interface DocumentCardProps {
  document: DocumentCardItem;
  index: number;
  featured?: boolean;
  onBookmarkChanged?: (docId: string, bookmarked: boolean) => void;
}

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 360, damping: 28 };

export function DocumentCard({
  document: doc,
  index,
  featured = false,
  onBookmarkChanged,
}: DocumentCardProps) {
  const router = useRouter();
  const { locale, user, t } = useApp();
  const [bookmarked, setBookmarked] = useState(doc.isBookmarked);
  const [savingBookmark, setSavingBookmark] = useState(false);

  const categoryLabel = CATEGORY_LABELS[locale][doc.category] || doc.category;
  const programLabel = PRODI_LABELS[locale][doc.programStudi] || doc.programStudi;

  const isAccentCategory = doc.category === "SKRIPSI" || doc.category === "PENELITIAN";

  async function handleBookmarkToggle() {
    if (!user) {
      router.push("/auth");
      return;
    }
    if (savingBookmark) return;

    setSavingBookmark(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/bookmark`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { bookmarked: boolean };
        setBookmarked(data.bookmarked);
        onBookmarkChanged?.(doc.id, data.bookmarked);
      }
    } finally {
      setSavingBookmark(false);
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        ...SPRING_SNAPPY,
        delay: Math.min(index * 0.055, 0.22),
      }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.99 }}
      className={`group relative flex flex-col justify-between rounded-[22px] border border-[var(--md-outline-variant)]/80 bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] hover:border-[var(--md-primary)]/55 transition-[background-color,border-color,box-shadow] duration-200 p-5 sm:p-6 md-card-interactive ${
        featured
          ? "lg:col-span-2 lg:flex-row lg:items-stretch lg:gap-8 bg-[var(--md-surface-container)] border-[var(--md-primary)]/35"
          : ""
      }`}
    >
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
              isAccentCategory
                ? "bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)]"
                : "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
            }`}
          >
            {categoryLabel}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[var(--md-surface-high)] text-[var(--md-on-surface-variant)] text-xs font-medium">
            {programLabel}
          </span>
          <span className="ml-auto font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--md-surface)]/80 border border-[var(--md-outline-variant)]/50 text-[var(--md-on-surface-variant)]">
            {doc.year}
          </span>
        </div>

        <h3
          className={`font-serif font-semibold leading-snug text-[var(--md-on-surface)] group-hover:text-[var(--md-primary)] transition-[color] duration-200 ${
            featured ? "text-2xl sm:text-[1.7rem]" : "text-xl"
          }`}
        >
          <Link href={`/documents/${doc.id}`} className="hover:underline underline-offset-4">
            {doc.title}
          </Link>
        </h3>

        <p className="text-sm font-medium text-[var(--md-on-surface-variant)] line-clamp-1">
          {doc.authors}
        </p>

        <p
          className={`text-sm leading-relaxed text-[var(--md-on-surface-variant)] ${
            featured ? "line-clamp-4" : "line-clamp-3"
          }`}
        >
          {doc.abstract}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--md-on-surface-variant)]">
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--md-on-surface)]">
            <RatingStarIcon
              className="w-4 h-4 text-[var(--md-tertiary)]"
              filled={doc.averageRating !== null}
            />
            {doc.averageRating !== null
              ? `${doc.averageRating} (${doc.ratingCount})`
              : t.card.noRating}
          </span>
          <span>
            {doc.viewCount} {t.card.views}
          </span>
          <span>
            {doc.downloadCount} {t.card.downloads}
          </span>
          <span className="font-mono">{formatFileSize(doc.fileSize)}</span>
        </div>
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 pt-4 mt-4 border-t border-[var(--md-outline-variant)]/60 ${
          featured
            ? "lg:pt-0 lg:mt-0 lg:border-t-0 lg:border-l lg:pl-6 lg:w-52 lg:flex-col lg:items-stretch lg:justify-center"
            : ""
        }`}
      >
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY}>
          <Link
            href={`/documents/${doc.id}`}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 transition-[opacity] duration-200 md-elevation-1"
          >
            <PdfIcon className="w-4 h-4" />
            <span>{t.card.readPdf}</span>
          </Link>
        </motion.div>

        <div className="flex items-center gap-2">
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            href={`/api/documents/${doc.id}/file?download=1`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-[var(--md-surface-high)] hover:bg-[var(--md-surface-highest)] text-[var(--md-on-surface)] text-xs font-semibold transition-[background-color] duration-200"
            title={t.card.download}
          >
            <DownloadIcon className="w-4 h-4" />
            <span>{t.card.download}</span>
          </motion.a>

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.88 }}
            transition={SPRING_SNAPPY}
            onClick={handleBookmarkToggle}
            disabled={savingBookmark}
            aria-label={bookmarked ? t.card.bookmarkSaved : t.card.bookmarkAdd}
            title={bookmarked ? t.card.bookmarkSaved : t.card.bookmarkAdd}
            className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-full border transition-[background-color,border-color,color] duration-200 cursor-pointer ${
              bookmarked
                ? "bg-[var(--md-tertiary-container)] border-[var(--md-tertiary)]/60 text-[var(--md-on-tertiary-container)]"
                : "bg-[var(--md-surface)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-high)]"
            }`}
          >
            <BookmarkIcon className="w-4 h-4" filled={bookmarked} />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
