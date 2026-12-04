"use client";

import React from "react";
import { motion } from "motion/react";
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

export function StatisticsSection({
  stats,
  onSelectCategory,
  onSelectProgram,
}: {
  stats: RepositoryStatsData;
  onSelectCategory?: (category: string) => void;
  onSelectProgram?: (program: string) => void;
}) {
  const { locale, t } = useApp();

  const maxCategory = Math.max(1, ...stats.byCategory.map((c) => c.count));
  const maxProgram = Math.max(1, ...stats.byProgram.map((p) => p.count));

  const metricCards = [
    { label: t.stats.totalDocs, value: stats.totalDocs, accent: true },
    { label: t.stats.totalViews, value: stats.totalViews, accent: false },
    { label: t.stats.totalDownloads, value: stats.totalDownloads, accent: false },
    { label: t.stats.registeredUsers, value: stats.totalUsers, accent: false },
  ];

  return (
    <section
      id="statistics"
      className="scroll-mt-20 py-12 sm:py-16 border-t border-[var(--md-outline-variant)]/60"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <WordRevealHeading
            as="h2"
            text={t.stats.heading}
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--md-on-surface)]"
          />
          <p className="mt-2.5 text-base text-[var(--md-on-surface-variant)]">
            {t.stats.subtitle}
          </p>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {metricCards.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className={`rounded-[20px] p-5 border ${
              item.accent
                ? "bg-[var(--md-primary-container)] border-[var(--md-primary)]/30 text-[var(--md-on-primary-container)]"
                : "bg-[var(--md-surface-low)] border-[var(--md-outline-variant)]/70 text-[var(--md-on-surface)]"
            }`}
          >
            <div className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight">
              {item.value}
            </div>
            <div className="mt-1 text-xs sm:text-sm font-medium opacity-85">
              {item.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Asymmetric Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Distribution (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-5 rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/70 p-6"
        >
          <h3 className="font-serif text-xl font-semibold text-[var(--md-on-surface)] mb-5">
            {t.stats.byCategory}
          </h3>
          <div className="flex flex-col gap-3.5">
            {stats.byCategory.map((item) => {
              const pct = Math.round((item.count / maxCategory) * 100);
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onSelectCategory?.(item.category)}
                  className="text-left group rounded-xl p-2 -mx-2 hover:bg-[var(--md-surface-high)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[var(--md-on-surface)] group-hover:text-[var(--md-primary)]">
                      {CATEGORY_LABELS[locale][item.category]}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--md-on-surface-variant)]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--md-surface-highest)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--md-primary)] transition-all duration-500"
                      style={{ width: `${Math.max(pct, item.count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Program Studi Distribution (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-7 rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/70 p-6"
        >
          <h3 className="font-serif text-xl font-semibold text-[var(--md-on-surface)] mb-5">
            {t.stats.byProgram}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {stats.byProgram.map((item) => {
              const pct = Math.round((item.count / maxProgram) * 100);
              return (
                <button
                  key={item.programStudi}
                  type="button"
                  onClick={() => onSelectProgram?.(item.programStudi)}
                  className="text-left rounded-2xl p-3.5 bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                      {PRODI_LABELS[locale][item.programStudi] || item.programStudi}
                    </span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] font-semibold">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--md-surface-highest)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--md-tertiary)] transition-all duration-500"
                      style={{ width: `${Math.max(pct, item.count > 0 ? 10 : 0)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
