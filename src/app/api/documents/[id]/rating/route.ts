import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Silakan masuk untuk memberi penilaian." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as { value?: number };
    const value = Number(body.value);

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return NextResponse.json({ error: "Nilai rating harus antara 1 sampai 5." }, { status: 400 });
    }

    const doc = await prisma.document.findUnique({ where: { id }, select: { id: true } });
    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    await prisma.rating.upsert({
      where: { userId_documentId: { userId: sessionUser.id, documentId: id } },
      update: { value },
      create: { userId: sessionUser.id, documentId: id, value },
    });

    const ratings = await prisma.rating.findMany({
      where: { documentId: id },
      select: { value: true },
    });

    const ratingCount = ratings.length;
    const averageRating =
      ratingCount > 0
        ? Number((ratings.reduce((sum, r) => sum + r.value, 0) / ratingCount).toFixed(1))
        : null;

    return NextResponse.json({
      averageRating,
      ratingCount,
      userRating: value,
    });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan penilaian." }, { status: 500 });
  }
}
