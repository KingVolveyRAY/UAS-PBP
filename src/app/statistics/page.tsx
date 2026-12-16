import React from "react";
import { DOCUMENT_CATEGORIES, FST_PROGRAMS } from "@/lib/constants";
import { getRepositoryStatistics } from "@/lib/documents";
import { StatisticsSection } from "@/components/StatisticsSection";
import { TeamFooter } from "@/components/TeamFooter";

export const dynamic = "force-dynamic";

const EMPTY_STATS = {
  totalDocs: 0,
  totalUsers: 0,
  totalViews: 0,
  totalDownloads: 0,
  byCategory: DOCUMENT_CATEGORIES.map((category) => ({ category, count: 0 })),
  byProgram: FST_PROGRAMS.map((programStudi) => ({ programStudi, count: 0 })),
};

export default async function StatisticsPage() {
  let stats = EMPTY_STATS;
  try {
    stats = await getRepositoryStatistics();
  } catch (err) {
    console.error("StatisticsPage SSR fallback:", err);
  }

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 min-h-[65vh]">
        <StatisticsSection stats={stats} headingEager showBackLink />
      </main>

      <TeamFooter />
    </>
  );
}
