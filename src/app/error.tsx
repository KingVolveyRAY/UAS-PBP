"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale, t } = useApp();

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div
        role="alert"
        className="rounded-[28px] bg-[var(--md-surface-low)] border border-[var(--md-outline-variant)] p-7 sm:p-10 text-center md-elevation-1"
      >
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--md-on-surface)]">
          {t.states.errorTitle}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--md-on-surface-variant)] max-w-md mx-auto">
          {locale === "id"
            ? "Koneksi ke server sedang sibuk atau terputus sesaat. Muat ulang halaman atau kembali ke katalog."
            : "Connection to the server was briefly interrupted. Reload this view or return to the catalog."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-6 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold active:scale-95 transition-transform duration-150 cursor-pointer"
          >
            {t.states.retry}
          </button>
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-[var(--md-surface-container)] text-sm font-semibold text-[var(--md-on-surface)]"
          >
            {t.nav.catalog}
          </Link>
        </div>
      </div>
    </main>
  );
}
