import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  isValidCategory,
  isValidProgram,
  queryDocuments,
  savePdfFile,
} from "@/lib/documents";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";
    const scope = searchParams.get("scope");

    let uploaderId: string | undefined;
    if (mine) {
      if (!sessionUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (!(sessionUser.role === "ADMIN" && scope === "all")) {
        uploaderId = sessionUser.id;
      }
    }

    const result = await queryDocuments(
      {
        q: searchParams.get("q") || undefined,
        category: searchParams.get("category") || undefined,
        programStudi: searchParams.get("programStudi") || undefined,
        year: searchParams.get("year") || undefined,
        sort: searchParams.get("sort") || undefined,
        page: Number(searchParams.get("page") || "1"),
        limit: Number(searchParams.get("limit") || "6"),
        uploaderId,
      },
      sessionUser?.id
    );

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar dokumen." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Silakan masuk untuk mengunggah dokumen." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const title = String(formData.get("title") || "").trim();
    const authors = String(formData.get("authors") || "").trim();
    const yearRaw = String(formData.get("year") || "").trim();
    const abstract = String(formData.get("abstract") || "").trim();
    const keywords = String(formData.get("keywords") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const programStudi = String(formData.get("programStudi") || "").trim();
    const file = formData.get("file");

    const year = Number(yearRaw);
    const currentYear = new Date().getFullYear() + 1;

    if (title.length < 4) {
      return NextResponse.json({ error: "Judul dokumen minimal 4 karakter." }, { status: 400 });
    }
    if (authors.length < 2) {
      return NextResponse.json({ error: "Nama penulis wajib diisi." }, { status: 400 });
    }
    if (!Number.isInteger(year) || year < 1990 || year > currentYear) {
      return NextResponse.json({ error: "Tahun terbit tidak valid." }, { status: 400 });
    }
    if (abstract.length < 20) {
      return NextResponse.json({ error: "Abstrak minimal 20 karakter." }, { status: 400 });
    }
    if (keywords.length < 2) {
      return NextResponse.json({ error: "Kata kunci wajib diisi." }, { status: 400 });
    }
    if (!isValidCategory(category)) {
      return NextResponse.json({ error: "Kategori dokumen tidak valid." }, { status: 400 });
    }
    if (!isValidProgram(programStudi)) {
      return NextResponse.json({ error: "Program studi tidak valid." }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Berkas PDF wajib diunggah." }, { status: 400 });
    }

    let stored: { fileName: string; filePath: string; fileSize: number; buffer: Buffer };
    try {
      stored = await savePdfFile(file);
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      if (code === "INVALID_FILE_SIZE") {
        return NextResponse.json({ error: "Ukuran berkas PDF harus antara 1 byte hingga 15 MB." }, { status: 400 });
      }
      return NextResponse.json({ error: "Berkas harus berupa dokumen PDF yang valid." }, { status: 400 });
    }

    const doc = await prisma.document.create({
      data: {
        title,
        authors,
        year,
        abstract,
        keywords,
        category,
        programStudi,
        fileName: stored.fileName,
        filePath: stored.filePath,
        fileSize: stored.fileSize,
        uploaderId: sessionUser.id,
        fileBlob: {
          create: {
            data: new Uint8Array(stored.buffer),
            mimeType: "application/pdf",
          },
        },
      },
      include: {
        uploader: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan dokumen." },
      { status: 500 }
    );
  }
}
