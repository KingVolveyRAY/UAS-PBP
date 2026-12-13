import { NextResponse } from "next/server";
import { getRepositoryStatistics } from "@/lib/documents";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getRepositoryStatistics();
    return NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "Gagal memuat statistik." }, { status: 500 });
  }
}
