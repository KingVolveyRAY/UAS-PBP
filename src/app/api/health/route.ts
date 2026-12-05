import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const documents = await prisma.document.count();
    return NextResponse.json({ ok: true, documents });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
