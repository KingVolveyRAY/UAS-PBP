import React from "react";

export default function StatisticsLoading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-12">
      <div className="h-10 w-40 rounded-full bg-[var(--md-surface-container)] animate-pulse mb-6" />
      <div className="space-y-3 mb-8 max-w-xl">
        <div className="h-10 w-3/4 rounded-2xl bg-[var(--md-surface-container)] animate-pulse" />
        <div className="h-5 w-full rounded-xl bg-[var(--md-surface-container)] animate-pulse" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-[22px] bg-[var(--md-surface-container)] animate-pulse"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 h-72 rounded-[24px] bg-[var(--md-surface-container)] animate-pulse" />
        <div className="lg:col-span-7 h-72 rounded-[24px] bg-[var(--md-surface-container)] animate-pulse" />
      </div>
    </main>
  );
}
