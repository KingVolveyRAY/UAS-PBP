import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [bookmarks, history] = await Promise.all([
      prisma.bookmark.findMany({
        where: { userId: sessionUser.id },
        orderBy: { createdAt: "desc" },
        include: {
          document: {
            include: {
              uploader: { select: { id: true, name: true } },
              ratings: { select: { value: true } },
              _count: { select: { comments: true } },
            },
          },
        },
      }),
      prisma.accessHistory.findMany({
        where: { userId: sessionUser.id },
        orderBy: { accessedAt: "desc" },
        take: 40,
        include: {
          document: {
            select: {
              id: true,
              title: true,
              authors: true,
              year: true,
              category: true,
              programStudi: true,
              fileSize: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        bookmarks: bookmarks.map((b) => {
        const ratingCount = b.document.ratings.length;
        const averageRating =
          ratingCount > 0
            ? Number(
                (
                  b.document.ratings.reduce((sum, r) => sum + r.value, 0) /
                  ratingCount
                ).toFixed(1)
              )
            : null;
        return {
          bookmarkId: b.id,
          savedAt: b.createdAt.toISOString(),
          document: {
            id: b.document.id,
            title: b.document.title,
            authors: b.document.authors,
            year: b.document.year,
            abstract: b.document.abstract,
            keywords: b.document.keywords,
            category: b.document.category,
            programStudi: b.document.programStudi,
            fileName: b.document.fileName,
            fileSize: b.document.fileSize,
            viewCount: b.document.viewCount,
            downloadCount: b.document.downloadCount,
            createdAt: b.document.createdAt.toISOString(),
            uploader: b.document.uploader,
            averageRating,
            ratingCount,
            commentCount: b.document._count.comments,
            isBookmarked: true,
          },
        };
      }),
      history: history.map((h) => ({
        id: h.id,
        action: h.action,
        accessedAt: h.accessedAt.toISOString(),
        document: h.document,
      })),
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return NextResponse.json({ error: "Gagal memuat pustaka pengguna." }, { status: 500 });
  }
}
