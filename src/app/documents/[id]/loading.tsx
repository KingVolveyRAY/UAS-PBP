import React from "react";

export default function DocumentDetailLoading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-12">
      <div className="h-10 w-40 rounded-full bg-[var(--md-surface-container)] animate-pulse mb-6" />
      <div className="space-y-3 mb-8 max-w-3xl">
        <div className="h-6 w-48 rounded-full bg-[var(--md-surface-high)] animate-pulse" />
        <div className="h-11 w-full rounded-2xl bg-[var(--md-surface-container)] animate-pulse" />
        <div className="h-5 w-1/2 rounded-xl bg-[var(--md-surface-container)] animate-pulse" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 h-[540px] rounded-[24px] bg-[var(--md-surface-container)] animate-pulse" />
        <div className="lg:col-span-4 space-y-5">
          <div className="h-36 rounded-[24px] bg-[var(--md-surface-container)] animate-pulse" />
          <div className="h-44 rounded-[24px] bg-[var(--md-surface-container)] animate-pulse" />
        </div>
      </div>
    </main>
  );
}
