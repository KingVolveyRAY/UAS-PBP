import { NextResponse } from "next/server";
import { getRepositoryStatistics } from "@/lib/documents";

export async function GET() {
  try {
    const stats = await getRepositoryStatistics();
    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: "Gagal memuat statistik." }, { status: 500 });
  }
}
