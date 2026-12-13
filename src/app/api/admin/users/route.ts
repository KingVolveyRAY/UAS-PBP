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
    if (sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        programStudi: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            documents: true,
            comments: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        users: users.map((u) => ({
          ...u,
          createdAt: u.createdAt.toISOString(),
        })),
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch {
    return NextResponse.json({ error: "Gagal memuat daftar pengguna." }, { status: 500 });
  }
}
