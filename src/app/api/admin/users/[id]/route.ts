import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      role?: "ADMIN" | "USER";
      isActive?: boolean;
    };

    if (id === sessionUser.id) {
      if (body.role === "USER" || body.isActive === false) {
        return NextResponse.json(
          { error: "Admin tidak dapat menurunkan atau menonaktifkan akunnya sendiri." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.role === "ADMIN" || body.role === "USER"
          ? { role: body.role as Role }
          : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
      },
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

    return NextResponse.json({
      user: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui hak akses pengguna." }, { status: 500 });
  }
}
