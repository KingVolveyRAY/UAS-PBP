import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { DocumentDetailClient } from "@/components/DocumentDetailClient";

export const dynamic = "force-dynamic";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sessionUser = await getSessionUser();

  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, name: true, email: true } },
      ratings: { select: { userId: true, value: true } },
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
      },
      bookmarks: sessionUser
        ? { where: { userId: sessionUser.id }, select: { id: true } }
        : false,
    },
  });

  if (!doc) {
    notFound();
  }

  const ratingCount = doc.ratings.length;
  const averageRating =
    ratingCount > 0
      ? Number((doc.ratings.reduce((sum, r) => sum + r.value, 0) / ratingCount).toFixed(1))
      : null;

  const userRating = sessionUser
    ? doc.ratings.find((r) => r.userId === sessionUser.id)?.value ?? null
    : null;

  return (
    <DocumentDetailClient
      initialDocument={{
        id: doc.id,
        title: doc.title,
        authors: doc.authors,
        year: doc.year,
        abstract: doc.abstract,
        keywords: doc.keywords,
        category: doc.category,
        programStudi: doc.programStudi,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        viewCount: doc.viewCount,
        downloadCount: doc.downloadCount,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
        uploader: doc.uploader,
        averageRating,
        ratingCount,
        userRating,
        isBookmarked: Array.isArray(doc.bookmarks) ? doc.bookmarks.length > 0 : false,
        comments: doc.comments.map((c) => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt.toISOString(),
          user: c.user,
        })),
      }}
    />
  );
}
