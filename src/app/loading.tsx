import React from "react";

export default function AppLoading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-12">
      <div className="space-y-6">
        <div className="space-y-3 max-w-2xl">
          <div className="h-4 w-40 rounded-full bg-[var(--md-surface-high)] animate-pulse" />
          <div className="h-10 w-3/4 rounded-2xl bg-[var(--md-surface-container)] animate-pulse" />
          <div className="h-5 w-full rounded-xl bg-[var(--md-surface-container)] animate-pulse" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 pt-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-56 rounded-[22px] bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/50 animate-pulse p-6"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
