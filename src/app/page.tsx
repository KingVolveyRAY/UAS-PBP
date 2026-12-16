import React from "react";
import { getSessionUser } from "@/lib/auth";
import { getRepositoryStatistics, queryDocuments } from "@/lib/documents";
import { DOCUMENT_CATEGORIES, FST_PROGRAMS, PAGE_SIZE_DEFAULT } from "@/lib/constants";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

const EMPTY_STATS = {
  totalDocs: 0,
  totalUsers: 0,
  totalViews: 0,
  totalDownloads: 0,
  byCategory: DOCUMENT_CATEGORIES.map((category) => ({ category, count: 0 })),
  byProgram: FST_PROGRAMS.map((programStudi) => ({ programStudi, count: 0 })),
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; programStudi?: string; q?: string }>;
}) {
  const [sessionUser, sp] = await Promise.all([getSessionUser(), searchParams]);
  const initialCategory = typeof sp.category === "string" ? sp.category : "";
  const initialProgramStudi = typeof sp.programStudi === "string" ? sp.programStudi : "";
  const initialQuery = typeof sp.q === "string" ? sp.q : "";

  let initialDocuments: Awaited<ReturnType<typeof queryDocuments>> = {
    items: [],
    total: 0,
    page: 1,
    totalPages: 1,
    availableYears: [],
  };
  let initialStats: Awaited<ReturnType<typeof getRepositoryStatistics>> = EMPTY_STATS;

  try {
    [initialDocuments, initialStats] = await Promise.all([
      queryDocuments(
        {
          page: 1,
          limit: PAGE_SIZE_DEFAULT,
          sort: "newest",
          category: initialCategory || undefined,
          programStudi: initialProgramStudi || undefined,
          q: initialQuery || undefined,
        },
        sessionUser?.id
      ),
      getRepositoryStatistics(),
    ]);
  } catch (err) {
    console.error("HomePage SSR fallback:", err);
  }

  const featuredDocument = initialDocuments.items[0] ?? null;

  return (
    <CatalogExplorer
      key={`${initialQuery}|${initialCategory}|${initialProgramStudi}`}
      initialDocuments={initialDocuments}
      initialStats={initialStats}
      featuredDocument={featuredDocument}
      initialFilters={{
        q: initialQuery,
        category: initialCategory,
        programStudi: initialProgramStudi,
      }}
    />
  );
}
