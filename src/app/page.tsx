import React from "react";
import { getSessionUser } from "@/lib/auth";
import { getRepositoryStatistics, queryDocuments } from "@/lib/documents";
import { PAGE_SIZE_DEFAULT } from "@/lib/constants";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessionUser = await getSessionUser();

  const [initialDocuments, initialStats] = await Promise.all([
    queryDocuments({ page: 1, limit: PAGE_SIZE_DEFAULT, sort: "newest" }, sessionUser?.id),
    getRepositoryStatistics(),
  ]);

  const featuredDocument = initialDocuments.items[0] ?? null;

  return (
    <CatalogExplorer
      initialDocuments={initialDocuments}
      initialStats={initialStats}
      featuredDocument={featuredDocument}
    />
  );
}
