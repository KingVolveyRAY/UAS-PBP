import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  isValidCategory,
  isValidProgram,
  removeStoredPdf,
  savePdfFile,
} from "@/lib/documents";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const sessionUser = await getSessionUser();
    const { searchParams } = new URL(request.url);
    const recordView = searchParams.get("recordView") === "1";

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
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    let currentViewCount = doc.viewCount;
    if (recordView) {
      const updated = await prisma.document.update({
        where: { id },
        data: { viewCount: { increment: 1 } },
        select: { viewCount: true },
      });
      currentViewCount = updated.viewCount;

      if (sessionUser) {
        await prisma.accessHistory.create({
          data: {
            userId: sessionUser.id,
            documentId: id,
            action: "VIEW",
          },
        });
      }
    }

    const ratingCount = doc.ratings.length;
    const averageRating =
      ratingCount > 0
        ? Number((doc.ratings.reduce((sum, r) => sum + r.value, 0) / ratingCount).toFixed(1))
        : null;
    const userRating = sessionUser
      ? doc.ratings.find((r) => r.userId === sessionUser.id)?.value ?? null
      : null;

    return NextResponse.json({
      document: {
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
        viewCount: currentViewCount,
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
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat detail dokumen." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    if (sessionUser.role !== "ADMIN" && existing.uploaderId !== sessionUser.id) {
      return NextResponse.json({ error: "Anda tidak memiliki izin mengubah dokumen ini." }, { status: 403 });
    }

    const formData = await request.formData();
    const title = String(formData.get("title") || existing.title).trim();
    const authors = String(formData.get("authors") || existing.authors).trim();
    const year = Number(formData.get("year") || existing.year);
    const abstract = String(formData.get("abstract") || existing.abstract).trim();
    const keywords = String(formData.get("keywords") || existing.keywords).trim();
    const category = String(formData.get("category") || existing.category).trim();
    const programStudi = String(formData.get("programStudi") || existing.programStudi).trim();
    const file = formData.get("file");

    if (title.length < 4 || authors.length < 2 || abstract.length < 20 || keywords.length < 2) {
      return NextResponse.json({ error: "Pastikan seluruh field metadata terisi lengkap." }, { status: 400 });
    }
    if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear() + 1) {
      return NextResponse.json({ error: "Tahun terbit tidak valid." }, { status: 400 });
    }
    if (!isValidCategory(category) || !isValidProgram(programStudi)) {
      return NextResponse.json({ error: "Kategori atau program studi tidak valid." }, { status: 400 });
    }

    let fileData: { fileName: string; filePath: string; fileSize: number; buffer: Buffer } | null = null;
    if (file instanceof File && file.size > 0) {
      try {
        fileData = await savePdfFile(file);
      } catch {
        return NextResponse.json({ error: "Berkas pengganti harus berupa PDF valid maksimal 15 MB." }, { status: 400 });
      }
    }

    const updated = await prisma.document.update({
      where: { id },
      data: {
        title,
        authors,
        year,
        abstract,
        keywords,
        category,
        programStudi,
        ...(fileData
          ? {
              fileName: fileData.fileName,
              filePath: fileData.filePath,
              fileSize: fileData.fileSize,
              fileBlob: {
                upsert: {
                  create: {
                    data: new Uint8Array(fileData.buffer),
                    mimeType: "application/pdf",
                  },
                  update: {
                    data: new Uint8Array(fileData.buffer),
                    mimeType: "application/pdf",
                  },
                },
              },
            }
          : {}),
      },
      include: {
        uploader: { select: { id: true, name: true } },
      },
    });

    if (fileData) {
      await removeStoredPdf(existing.filePath);
    }

    return NextResponse.json({ document: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui dokumen." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    if (sessionUser.role !== "ADMIN" && existing.uploaderId !== sessionUser.id) {
      return NextResponse.json({ error: "Anda tidak memiliki izin menghapus dokumen ini." }, { status: 403 });
    }

    await prisma.document.delete({ where: { id } });
    await removeStoredPdf(existing.filePath);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus dokumen." }, { status: 500 });
  }
}
