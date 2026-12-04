import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Silakan masuk untuk menyimpan favorit." }, { status: 401 });
    }

    const { id } = await context.params;
    const doc = await prisma.document.findUnique({ where: { id }, select: { id: true } });
    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    const existing = await prisma.bookmark.findUnique({
      where: { userId_documentId: { userId: sessionUser.id, documentId: id } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return NextResponse.json({ bookmarked: false });
    }

    await prisma.bookmark.create({
      data: { userId: sessionUser.id, documentId: id },
    });
    return NextResponse.json({ bookmarked: true });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui favorit." }, { status: 500 });
  }
}
