import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { sanitizeUploadPath } from "@/lib/documents";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get("download") === "1";

    const doc = await prisma.document.findUnique({
      where: { id },
      select: {
        id: true,
        fileName: true,
        filePath: true,
        fileBlob: {
          select: { data: true },
        },
      },
    });

    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    let fileBuffer: Buffer | null = null;

    // 1. Primary source: Neon PostgreSQL DocumentFile binary (persistent across all serverless instances)
    if (doc.fileBlob?.data) {
      fileBuffer = Buffer.from(doc.fileBlob.data);
    } else {
      // 2. Fallback: local/bundled PDF path on filesystem
      const fullPath = sanitizeUploadPath(doc.filePath);
      if (fullPath) {
        try {
          fileBuffer = await fs.readFile(fullPath);
        } catch {
          fileBuffer = null;
        }
      }
    }

    if (!fileBuffer) {
      return NextResponse.json(
        { error: "Berkas PDF tidak ditemukan di penyimpanan database maupun server." },
        { status: 404 }
      );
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
        "Accept-Ranges": "bytes",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": isDownload ? "no-store" : "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal membaca berkas PDF." }, { status: 500 });
  }
}
