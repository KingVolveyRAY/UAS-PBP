import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { sanitizeUploadPath } from "@/lib/documents";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get("download") === "1";

    const doc = await prisma.document.findUnique({
      where: { id },
      select: { id: true, fileName: true, filePath: true },
    });

    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    const fullPath = sanitizeUploadPath(doc.filePath);
    if (!fullPath) {
      return NextResponse.json({ error: "Lokasi berkas tidak valid." }, { status: 400 });
    }

    let fileBuffer: Buffer;
    try {
      fileBuffer = await fs.readFile(fullPath);
    } catch {
      return NextResponse.json({ error: "Berkas PDF tidak ditemukan di server." }, { status: 404 });
    }

    if (isDownload) {
      const sessionUser = await getSessionUser();
      await prisma.document.update({
        where: { id },
        data: { downloadCount: { increment: 1 } },
      });
      if (sessionUser) {
        await prisma.accessHistory.create({
          data: {
            userId: sessionUser.id,
            documentId: id,
            action: "DOWNLOAD",
          },
        });
      }
    }

    const cleanFileName = doc.fileName.replace(/["\r\n]/g, "_");
    const disposition = isDownload ? "attachment" : "inline";

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${cleanFileName}"`,
        "Content-Length": String(fileBuffer.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal membaca berkas PDF." }, { status: 500 });
  }
}
