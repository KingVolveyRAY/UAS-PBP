"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "motion/react";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import type { DocumentCategory } from "@/lib/constants";
import { useApp } from "./AppProvider";
import { WordRevealHeading } from "./WordRevealHeading";

export interface RepositoryStatsData {
  totalDocs: number;
  totalUsers: number;
  totalViews: number;
  totalDownloads: number;
  byCategory: Array<{ category: DocumentCategory; count: number }>;
  byProgram: Array<{ programStudi: string; count: number }>;
}

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 360, damping: 28 };

export function StatisticsSection({
  stats,
  onSelectCategory,
  onSelectProgram,
  headingEager = false,
  showBackLink = false,
}: {
  stats: RepositoryStatsData;
  onSelectCategory?: (category: string) => void;
  onSelectProgram?: (program: string) => void;
  headingEager?: boolean;
  showBackLink?: boolean;
}) {
  const router = useRouter();
  const { locale, t } = useApp();

  const maxCategory = Math.max(1, ...stats.byCategory.map((c) => c.count));
  const maxProgram = Math.max(1, ...stats.byProgram.map((p) => p.count));

  const metricCards = [
    { label: t.stats.totalDocs, value: stats.totalDocs, accent: true },
    { label: t.stats.totalViews, value: stats.totalViews, accent: false },
    { label: t.stats.totalDownloads, value: stats.totalDownloads, accent: false },
    { label: t.stats.registeredUsers, value: stats.totalUsers, accent: false },
  ];

  function handleCategoryClick(category: string) {
    if (onSelectCategory) {
      onSelectCategory(category);
      return;
    }
    router.push(`/?category=${encodeURIComponent(category)}#catalog-list`);
  }

  function handleProgramClick(program: string) {
    if (onSelectProgram) {
      onSelectProgram(program);
      return;
    }
    router.push(`/?programStudi=${encodeURIComponent(program)}#catalog-list`);
  }

  return (
    <section
      id="statistics"
      className={
        headingEager
          ? "py-2"
          : "scroll-mt-20 py-12 sm:py-16 border-t border-[var(--md-outline-variant)]/60"
      }
    >
      {showBackLink ? (
        <div className="mb-6">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center min-h-[44px] px-4 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] text-sm font-medium text-[var(--md-on-surface)] active:scale-95 transition-[background-color,transform] duration-150"
          >
            &larr; {t.detail.backToCatalog}
          </Link>
        </div>
      ) : null}

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <WordRevealHeading
            as={headingEager ? "h1" : "h2"}
            eager={headingEager}
            text={t.stats.heading}
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--md-on-surface)]"
          />
          <p className="mt-2.5 text-base text-[var(--md-on-surface-variant)]">
            {t.stats.subtitle}
          </p>
          <p className="mt-1.5 text-xs font-medium text-[var(--md-primary)]">
            {locale === "id"
              ? "Tip: klik salah satu kategori atau program studi untuk langsung menyaring dokumen di Katalog."
              : "Tip: click any category or study program below to filter documents in the Catalog."}
          </p>
        </div>
      </div>

      {/* Live Summary Strip */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6"
      >
        {metricCards.map((item) => (
          <div
            key={item.label}
            className={`rounded-[22px] p-5 border md-card-interactive hover:-translate-y-0.5 transition-[transform,background-color,border-color,box-shadow] duration-150 ${
              item.accent
                ? "bg-[var(--md-primary-container)] border-[var(--md-primary)]/35 text-[var(--md-on-primary-container)]"
                : "bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] border-[var(--md-outline-variant)]/75 text-[var(--md-on-surface)]"
            }`}
          >
            <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight">
              {item.value}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium opacity-85">
              {item.label}
            </div>
          </div>
        ))}
      </m.div>

      {/* Asymmetric Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Distribution (5 cols) */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={SPRING_SNAPPY}
          className="lg:col-span-5 rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/75 p-6 md-elevation-1"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <h3 className="font-serif text-xl font-semibold text-[var(--md-on-surface)]">
              {t.stats.byCategory}
            </h3>
            <span className="text-[11px] font-medium text-[var(--md-on-surface-variant)]">
              {locale === "id" ? "Filter Katalog →" : "Filter Catalog →"}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {stats.byCategory.map((item) => {
              const ratio = item.count > 0 ? Math.max(item.count / maxCategory, 0.08) : 0;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleCategoryClick(item.category)}
                  className="text-left group rounded-xl p-2.5 -mx-2.5 hover:bg-[var(--md-surface-high)] active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-[var(--md-on-surface)] group-hover:text-[var(--md-primary)] transition-[color] duration-150">
                      {CATEGORY_LABELS[locale][item.category]}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--md-on-surface-variant)]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--md-surface-highest)] overflow-hidden">
                    <div
                      style={{ transform: `scaleX(${ratio})` }}
                      className="h-full w-full origin-left rounded-full bg-[var(--md-primary)] transition-transform duration-300 ease-out"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </m.div>

        {/* Program Studi Distribution (7 cols) */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ ...SPRING_SNAPPY, delay: 0.04 }}
          className="lg:col-span-7 rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-6 md-elevation-1"
        >
          <div className="flex items-center justify-between gap-2 mb-5">
            <h3 className="font-serif text-xl font-semibold text-[var(--md-on-surface)]">
              {t.stats.byProgram}
            </h3>
            <span className="text-[11px] font-medium text-[var(--md-on-surface-variant)]">
              {locale === "id" ? "Filter Katalog →" : "Filter Catalog →"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {stats.byProgram.map((item) => {
              const ratio = item.count > 0 ? Math.max(item.count / maxProgram, 0.1) : 0;
              return (
                <button
                  key={item.programStudi}
                  type="button"
                  onClick={() => handleProgramClick(item.programStudi)}
                  className="text-left rounded-2xl p-4 bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/60 hover:border-[var(--md-tertiary)]/50 hover:-translate-y-0.5 active:scale-[0.98] transition-[transform,background-color,border-color,box-shadow] duration-150 md-card-interactive cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                      {PRODI_LABELS[locale][item.programStudi] || item.programStudi}
                    </span>
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] font-semibold">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--md-surface-highest)] overflow-hidden">
                    <div
                      style={{ transform: `scaleX(${ratio})` }}
                      className="h-full w-full origin-left rounded-full bg-[var(--md-tertiary)] transition-transform duration-300 ease-out"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </m.div>
      </div>
    </section>
  );
}
