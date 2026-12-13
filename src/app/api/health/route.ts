import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [documents, users] = await Promise.all([
      prisma.document.count(),
      prisma.user.count(),
    ]);
    return NextResponse.json(
      { ok: true, database: "neon-postgresql", documents, users },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
