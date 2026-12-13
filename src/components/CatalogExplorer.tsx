"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { DOCUMENT_CATEGORIES, FST_PROGRAMS, PAGE_SIZE_DEFAULT } from "@/lib/constants";
import type { DocumentCardItem } from "@/lib/documents";
import { CATEGORY_LABELS, PRODI_LABELS } from "@/lib/i18n";
import { useApp } from "./AppProvider";
import { WordRevealHeading } from "./WordRevealHeading";
import { DocumentCard } from "./DocumentCard";
import { StatisticsSection, type RepositoryStatsData } from "./StatisticsSection";
import { TeamFooter } from "./TeamFooter";
import { PdfIcon, SearchIcon, UploadIcon } from "./Icons";

interface CatalogExplorerProps {
  initialDocuments: {
    items: DocumentCardItem[];
    total: number;
    page: number;
    totalPages: number;
    availableYears: number[];
  };
  initialStats: RepositoryStatsData;
  featuredDocument: DocumentCardItem | null;
}

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 360, damping: 28 };

export function CatalogExplorer({
  initialDocuments,
  initialStats,
  featuredDocument,
}: CatalogExplorerProps) {
  const { locale, user, t } = useApp();

  const [items, setItems] = useState<DocumentCardItem[]>(initialDocuments.items);
  const [total, setTotal] = useState(initialDocuments.total);
  const [page, setPage] = useState(initialDocuments.page);
  const [totalPages, setTotalPages] = useState(initialDocuments.totalPages);
  const [availableYears, setAvailableYears] = useState<number[]>(
    initialDocuments.availableYears
  );
  const [stats, setStats] = useState<RepositoryStatsData>(initialStats);

  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [category, setCategory] = useState("");
  const [programStudi, setProgramStudi] = useState("");
  const [year, setYear] = useState("");
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refresh ScrollTrigger whenever catalog list height changes dynamically
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [items, page, loading]);

  const fetchCatalog = useCallback(
    async (opts: {
      q: string;
      category: string;
      programStudi: string;
      year: string;
      sort: string;
      page: number;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (opts.q) params.set("q", opts.q);
        if (opts.category) params.set("category", opts.category);
        if (opts.programStudi) params.set("programStudi", opts.programStudi);
        if (opts.year) params.set("year", opts.year);
        if (opts.sort) params.set("sort", opts.sort);
        params.set("page", String(opts.page));
        params.set("limit", String(PAGE_SIZE_DEFAULT));

        const [docsRes, statsRes] = await Promise.all([
          fetch(`/api/documents?${params.toString()}`, { cache: "no-store" }),
          fetch("/api/statistics", { cache: "no-store" }),
        ]);

        if (!docsRes.ok) {
          throw new Error("Failed to fetch documents");
        }

        const docsData = (await docsRes.json()) as {
          items: DocumentCardItem[];
          total: number;
          page: number;
          totalPages: number;
          availableYears: number[];
        };

        setItems(docsData.items);
        setTotal(docsData.total);
        setPage(docsData.page);
        setTotalPages(docsData.totalPages);
        setAvailableYears(docsData.availableYears);

        if (statsRes.ok) {
          const statsData = (await statsRes.json()) as RepositoryStatsData;
          setStats(statsData);
        }
      } catch {
        setError(t.states.errorTitle);
      } finally {
        setLoading(false);
      }
    },
    [t.states.errorTitle]
  );

  function runQuery(next: {
    q?: string;
    category?: string;
    programStudi?: string;
    year?: string;
    sort?: string;
    page?: number;
  }) {
    const merged = {
      q: next.q !== undefined ? next.q : appliedQuery,
      category: next.category !== undefined ? next.category : category,
      programStudi:
        next.programStudi !== undefined ? next.programStudi : programStudi,
      year: next.year !== undefined ? next.year : year,
      sort: next.sort !== undefined ? next.sort : sort,
      page: next.page !== undefined ? next.page : page,
    };
    void fetchCatalog(merged);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setPage(1);
    setAppliedQuery(trimmed);
    runQuery({ q: trimmed, page: 1 });
    document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
  }

  function applyCategory(val: string) {
    setPage(1);
    setCategory(val);
    runQuery({ category: val, page: 1 });
  }

  function applyProgram(val: string) {
    setPage(1);
    setProgramStudi(val);
    runQuery({ programStudi: val, page: 1 });
  }

  function resetAllFilters() {
    setSearchInput("");
    setAppliedQuery("");
    setCategory("");
    setProgramStudi("");
    setYear("");
    setSort("newest");
    setPage(1);
    void fetchCatalog({
      q: "",
      category: "",
      programStudi: "",
      year: "",
      sort: "newest",
      page: 1,
    });
  }

  const hasActiveFilter = Boolean(
    appliedQuery || category || programStudi || year || sort !== "newest"
  );
  const showFeaturedCard = !hasActiveFilter && page === 1 && items.length > 2;

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10">
        {/* Asymmetric Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch pb-12 sm:pb-14">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[var(--md-primary)] mb-3">
                {t.hero.eyebrow}
              </p>

              <WordRevealHeading
                as="h1"
                eager
                text={t.hero.title}
                className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] font-semibold leading-[1.1] tracking-tight text-[var(--md-on-surface)]"
              />

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[var(--md-on-surface-variant)] max-w-2xl">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-[22px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/85 focus-within:border-[var(--md-primary)] md-elevation-1 transition-[border-color] duration-200"
              >
                <label htmlFor="hero-search" className="sr-only">
                  {t.hero.searchPlaceholder}
                </label>
                <div className="flex items-center gap-2.5 flex-1 px-3">
                  <SearchIcon className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
                  <input
                    id="hero-search"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full min-h-[44px] bg-transparent text-sm sm:text-base text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/80 focus:outline-none"
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  className="min-h-[46px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:opacity-92 transition-[opacity] duration-200 md-elevation-1 shrink-0 cursor-pointer"
                >
                  {t.hero.searchAction}
                </motion.button>
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                >
                  <Link
                    href={user ? "/manage" : "/auth"}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] text-sm font-semibold hover:opacity-92 transition-[opacity] duration-200 md-elevation-1"
                  >
                    <UploadIcon className="w-4 h-4" />
                    <span>{t.hero.uploadPrompt}</span>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                >
                  <a
                    href="#catalog-list"
                    className="inline-flex items-center min-h-[44px] px-5 rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] text-sm font-medium text-[var(--md-on-surface)] transition-[background-color,border-color] duration-200"
                  >
                    {t.hero.browseAll}
                  </a>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Right Editorial Summary & Latest Entry */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              transition={SPRING_SNAPPY}
              className="rounded-[24px] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border border-[var(--md-primary)]/25 p-6 md-card-interactive"
            >
              <div className="text-xs font-semibold uppercase tracking-wider opacity-80">
                {t.hero.realCollectionLabel}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-serif text-4xl font-semibold">
                  {stats.totalDocs}
                </span>
                <span className="text-sm font-medium">{t.hero.docsSuffix}</span>
                <span className="opacity-45">|</span>
                <span className="font-mono text-lg font-semibold">
                  {FST_PROGRAMS.length}
                </span>
                <span className="text-sm font-medium">{t.hero.prodiCountSuffix}</span>
              </div>
            </motion.div>

            {featuredDocument ? (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ ...SPRING_SNAPPY, delay: 0.06 }}
                className="flex-1 flex flex-col justify-between rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/80 hover:border-[var(--md-primary)]/50 transition-[border-color,box-shadow] duration-200 p-6 md-card-interactive"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--md-tertiary)] mb-2.5">
                    <span>{t.hero.featuredLabel}</span>
                    <span className="font-mono text-[var(--md-on-surface-variant)]">
                      {featuredDocument.year}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-[var(--md-on-surface)]">
                    <Link
                      href={`/documents/${featuredDocument.id}`}
                      className="hover:text-[var(--md-primary)] transition-[color] duration-200"
                    >
                      {featuredDocument.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[var(--md-on-surface-variant)]">
                    {featuredDocument.authors}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--md-on-surface-variant)] line-clamp-3">
                    {featuredDocument.abstract}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--md-outline-variant)]/60 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-[var(--md-surface-high)] text-[var(--md-on-surface)]">
                    {PRODI_LABELS[locale][featuredDocument.programStudi] ||
                      featuredDocument.programStudi}
                  </span>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                  >
                    <Link
                      href={`/documents/${featuredDocument.id}`}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] transition-[background-color] duration-200"
                    >
                      <PdfIcon className="w-4 h-4 text-[var(--md-primary)]" />
                      <span>{t.hero.openDocument}</span>
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            ) : null}
          </div>
        </section>

        {/* Catalog & Multi-Attribute Filters */}
        <section
          id="catalog-list"
          className="scroll-mt-20 py-10 sm:py-12 border-t border-[var(--md-outline-variant)]/60"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <WordRevealHeading
                as="h2"
                text={t.filters.heading}
                className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-[var(--md-on-surface)]"
              />
            </div>

            {hasActiveFilter ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={resetAllFilters}
                className="self-start md:self-auto min-h-[44px] px-4 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] text-xs font-semibold cursor-pointer"
              >
                {t.filters.resetFilters}
              </motion.button>
            ) : null}
          </div>

          {/* Filter Surface Panel with Shared LayoutId Pills */}
          <div className="rounded-[24px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)]/75 p-4 sm:p-5 mb-7 flex flex-col gap-4 md-elevation-1">
            {/* Category Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { key: "", label: t.filters.allCategories },
                ...DOCUMENT_CATEGORIES.map((cat) => ({
                  key: cat,
                  label: CATEGORY_LABELS[locale][cat],
                })),
              ].map((chip) => {
                const active = category === chip.key;
                return (
                  <motion.button
                    key={chip.key || "all-cats"}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() =>
                      applyCategory(chip.key && chip.key === category ? "" : chip.key)
                    }
                    className={`relative z-10 shrink-0 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold transition-[color,background-color] duration-200 cursor-pointer ${
                      active
                        ? "text-[var(--md-on-primary)]"
                        : "bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-high)]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="category-active-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--md-primary)] md-elevation-1"
                      />
                    ) : null}
                    {chip.label}
                  </motion.button>
                );
              })}
            </div>

            {/* Study Program Chips + Year & Sort Selects */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[var(--md-outline-variant)]/50">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 lg:flex-wrap">
                {[
                  { key: "", label: t.filters.allPrograms },
                  ...FST_PROGRAMS.map((prodi) => ({
                    key: prodi,
                    label: PRODI_LABELS[locale][prodi] || prodi,
                  })),
                ].map((chip) => {
                  const active = programStudi === chip.key;
                  return (
                    <motion.button
                      key={chip.key || "all-prodi"}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={() =>
                        applyProgram(
                          chip.key && chip.key === programStudi ? "" : chip.key
                        )
                      }
                      className={`relative z-10 shrink-0 min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-[color,background-color] duration-200 cursor-pointer ${
                        active
                          ? "text-[var(--md-on-secondary-container)]"
                          : "bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/70 text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="prodi-active-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 -z-10 rounded-xl bg-[var(--md-secondary-container)]"
                        />
                      ) : null}
                      {chip.label}
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <label htmlFor="year-filter" className="sr-only">
                  {t.filters.allYears}
                </label>
                <select
                  id="year-filter"
                  value={year}
                  onChange={(e) => {
                    const nextYear = e.target.value;
                    setPage(1);
                    setYear(nextYear);
                    runQuery({ year: nextYear, page: 1 });
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs sm:text-sm font-medium text-[var(--md-on-surface)]"
                >
                  <option value="">{t.filters.allYears}</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                    </option>
                  ))}
                </select>

                <label htmlFor="sort-filter" className="sr-only">
                  Sort
                </label>
                <select
                  id="sort-filter"
                  value={sort}
                  onChange={(e) => {
                    const nextSort = e.target.value;
                    setPage(1);
                    setSort(nextSort);
                    runQuery({ sort: nextSort, page: 1 });
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)] text-xs sm:text-sm font-medium text-[var(--md-on-surface)]"
                >
                  <option value="newest">{t.filters.sortNewest}</option>
                  <option value="topRated">{t.filters.sortTopRated}</option>
                  <option value="mostViewed">{t.filters.sortMostViewed}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Count Summary */}
          <div className="flex items-center justify-between gap-4 mb-5 text-sm text-[var(--md-on-surface-variant)]">
            <span>
              {t.filters.showing}{" "}
              <strong className="text-[var(--md-on-surface)]">{items.length}</strong>{" "}
              {t.filters.of}{" "}
              <strong className="text-[var(--md-on-surface)]">{total}</strong>{" "}
              {t.filters.documents}
              {appliedQuery ? (
                <span className="ml-1.5 font-mono text-xs px-2 py-0.5 rounded-md bg-[var(--md-surface-container)]">
                  &ldquo;{appliedQuery}&rdquo;
                </span>
              ) : null}
            </span>
            <span className="font-mono text-xs">
              {t.filters.page} {page} / {totalPages}
            </span>
          </div>

          {/* UI States: Loading / Error / Empty / Results */}
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                role="status"
                aria-live="polite"
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
              >
                <span className="sr-only">{t.states.loadingTitle}</span>
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="h-60 rounded-[22px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/50 animate-pulse p-6 flex flex-col justify-between"
                  >
                    <div className="flex gap-2">
                      <div className="h-6 w-20 rounded-full bg-[var(--md-surface-high)]" />
                      <div className="h-6 w-32 rounded-lg bg-[var(--md-surface-high)]" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-6 w-4/5 rounded bg-[var(--md-surface-high)]" />
                      <div className="h-4 w-1/2 rounded bg-[var(--md-surface-high)]" />
                      <div className="h-12 w-full rounded bg-[var(--md-surface-high)]" />
                    </div>
                    <div className="h-10 w-36 rounded-full bg-[var(--md-surface-high)]" />
                  </div>
                ))}
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="rounded-[24px] bg-[var(--md-error-container)] text-[var(--md-on-error-container)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-serif text-xl font-semibold">{t.states.errorTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    fetchCatalog({
                      q: appliedQuery,
                      category,
                      programStudi,
                      year,
                      sort,
                      page,
                    })
                  }
                  className="min-h-[44px] px-5 rounded-full bg-[var(--md-error)] text-[var(--md-on-error)] text-sm font-semibold cursor-pointer"
                >
                  {t.states.retry}
                </button>
              </motion.div>
            ) : items.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-[24px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/70 p-8 sm:p-12 text-center"
              >
                <h3 className="font-serif text-2xl font-semibold text-[var(--md-on-surface)]">
                  {t.states.emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-[var(--md-on-surface-variant)] max-w-md mx-auto">
                  {t.states.emptyBody}
                </p>
                {hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 min-h-[44px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold cursor-pointer"
                  >
                    {t.filters.resetFilters}
                  </button>
                ) : null}
              </motion.div>
            ) : (
              <motion.div
                key={`results-${page}-${category}-${programStudi}-${year}-${sort}-${appliedQuery}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
              >
                {items.map((doc, idx) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    index={idx}
                    featured={showFeaturedCard && idx === 0}
                    onBookmarkChanged={(docId, bookmarked) => {
                      setItems((prev) =>
                        prev.map((d) =>
                          d.id === docId ? { ...d, isBookmarked: bookmarked } : d
                        )
                      );
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination */}
          {totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="mt-8 flex flex-wrap items-center justify-center gap-2"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                disabled={page <= 1}
                onClick={() => {
                  const prevPage = Math.max(1, page - 1);
                  setPage(prevPage);
                  runQuery({ page: prevPage });
                  document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="min-h-[44px] px-4 rounded-full bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-sm font-medium text-[var(--md-on-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                {t.filters.previous}
              </motion.button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <motion.button
                  key={pageNum}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  transition={SPRING_SNAPPY}
                  aria-current={pageNum === page ? "page" : undefined}
                  onClick={() => {
                    setPage(pageNum);
                    runQuery({ page: pageNum });
                    document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`min-h-[44px] min-w-[44px] px-3 rounded-full text-sm font-mono font-semibold transition-[background-color,color,border-color] duration-200 cursor-pointer ${
                    pageNum === page
                      ? "bg-[var(--md-primary)] text-[var(--md-on-primary)] md-elevation-1"
                      : "bg-[var(--md-surface-low)] hover:bg-[var(--md-surface-container)] text-[var(--md-on-surface)] border border-[var(--md-outline-variant)]/70"
                  }`}
                >
                  {pageNum}
                </motion.button>
              ))}

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                disabled={page >= totalPages}
                onClick={() => {
                  const nextPage = Math.min(totalPages, page + 1);
                  setPage(nextPage);
                  runQuery({ page: nextPage });
                  document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="min-h-[44px] px-4 rounded-full bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-sm font-medium text-[var(--md-on-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                {t.filters.next}
              </motion.button>
            </nav>
          ) : null}
        </section>

        {/* Live Statistics Dashboard */}
        <StatisticsSection
          stats={stats}
          onSelectCategory={(cat) => {
            applyCategory(cat);
            document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
          }}
          onSelectProgram={(prodi) => {
            applyProgram(prodi);
            document.getElementById("catalog-list")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </main>

      <TeamFooter />
    </>
  );
}
