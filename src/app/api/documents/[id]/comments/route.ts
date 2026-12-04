import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Silakan masuk untuk mengirim komentar." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as { content?: string };
    const content = body.content?.trim() || "";

    if (content.length < 2 || content.length > 1000) {
      return NextResponse.json(
        { error: "Komentar harus terdiri dari 2 hingga 1000 karakter." },
        { status: 400 }
      );
    }

    const doc = await prisma.document.findUnique({ where: { id }, select: { id: true } });
    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId: sessionUser.id,
        documentId: id,
      },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    return NextResponse.json(
      {
        comment: {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt.toISOString(),
          user: comment.user,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Gagal mengirim komentar." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("commentId");
    if (!commentId) {
      return NextResponse.json({ error: "ID komentar diperlukan." }, { status: 400 });
    }

    const existing = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!existing) {
      return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
    }

    if (existing.userId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Tidak diizinkan menghapus komentar ini." }, { status: 403 });
    }

    await prisma.comment.delete({ where: { id: commentId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus komentar." }, { status: 500 });
  }
}
