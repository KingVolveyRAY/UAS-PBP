import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { Category, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { DOCUMENT_CATEGORIES, FST_PROGRAMS, PAGE_SIZE_DEFAULT } from "./constants";

export const BUNDLED_UPLOAD_ROOT = path.resolve(
  /*turbopackIgnore: true*/ process.cwd(),
  "storage",
  "uploads"
);
export const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

function getWritableUploadRoot(): string {
  if (process.env.VERCEL === "1") {
    return path.join(os.tmpdir(), "fst-repo-uploads");
  }
  try {
    fsSync.accessSync(BUNDLED_UPLOAD_ROOT, fsSync.constants.W_OK);
    return BUNDLED_UPLOAD_ROOT;
  } catch {
    return path.join(os.tmpdir(), "fst-repo-uploads");
  }
}

export function isValidCategory(value: string): value is Category {
  return (DOCUMENT_CATEGORIES as readonly string[]).includes(value);
}

export function isValidProgram(value: string): boolean {
  return (FST_PROGRAMS as readonly string[]).includes(value);
}

function extractSafeFileName(relativeFilePath: string): string | null {
  const normalized = relativeFilePath.replace(/\\/g, "/");
  if (!normalized.startsWith("storage/uploads/") || normalized.includes("..")) {
    return null;
  }
  const fileName = normalized.slice("storage/uploads/".length);
  if (!fileName || fileName.includes("/")) {
    return null;
  }
  return fileName;
}

export function sanitizeUploadPath(relativeFilePath: string): string | null {
  const fileName = extractSafeFileName(relativeFilePath);
  if (!fileName) return null;

  const writableCandidate = path.join(/*turbopackIgnore: true*/ getWritableUploadRoot(), fileName);
  if (fsSync.existsSync(/*turbopackIgnore: true*/ writableCandidate)) {
    return writableCandidate;
  }

  const bundledCandidate = path.join(/*turbopackIgnore: true*/ BUNDLED_UPLOAD_ROOT, fileName);
  if (fsSync.existsSync(/*turbopackIgnore: true*/ bundledCandidate)) {
    return bundledCandidate;
  }

  return writableCandidate;
}

export async function savePdfFile(file: File): Promise<{
  fileName: string;
  filePath: string;
  fileSize: number;
  buffer: Buffer;
}> {
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    throw new Error("INVALID_FILE_TYPE");
  }
  if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
    throw new Error("INVALID_FILE_SIZE");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    throw new Error("INVALID_PDF_SIGNATURE");
  }

  const safeBase = path
    .basename(file.name, path.extname(file.name))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "dokumen-fst";

  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}.pdf`;
  const relativePath = `storage/uploads/${uniqueName}`;

  // Best-effort local disk mirror for development; authoritative binary lives in Neon Postgres DocumentFile
  try {
    const uploadRoot = getWritableUploadRoot();
    await fs.mkdir(uploadRoot, { recursive: true });
    await fs.writeFile(path.join(uploadRoot, uniqueName), buffer);
  } catch {
    // Ignore read-only filesystem errors in serverless environments
  }

  return {
    fileName: file.name,
    filePath: relativePath,
    fileSize: buffer.length,
    buffer,
  };
}

export async function removeStoredPdf(relativeFilePath: string): Promise<void> {
  const fileName = extractSafeFileName(relativeFilePath);
  if (!fileName) return;
  const writableTarget = path.join(/*turbopackIgnore: true*/ getWritableUploadRoot(), fileName);
  try {
    await fs.unlink(writableTarget);
  } catch {
    // Ignore missing or read-only bundled file during cleanup
  }
}

export interface DocumentQueryParams {
  q?: string;
  category?: string;
  programStudi?: string;
  year?: string;
  sort?: string;
  page?: number;
  limit?: number;
  uploaderId?: string;
}

export interface DocumentCardItem {
  id: string;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  keywords: string;
  category: Category;
  programStudi: string;
  fileName: string;
  fileSize: number;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  uploader: {
    id: string;
    name: string;
  };
  averageRating: number | null;
  ratingCount: number;
  commentCount: number;
  isBookmarked: boolean;
}

export async function queryDocuments(
  params: DocumentQueryParams,
  currentUserId?: string | null
): Promise<{
  items: DocumentCardItem[];
  total: number;
  page: number;
  totalPages: number;
  availableYears: number[];
}> {
  const q = params.q?.trim() || "";
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(params.limit) || PAGE_SIZE_DEFAULT));

  const where: Prisma.DocumentWhereInput = {};

  if (params.category && isValidCategory(params.category)) {
    where.category = params.category;
  }

  if (params.programStudi && isValidProgram(params.programStudi)) {
    where.programStudi = params.programStudi;
  }

  if (params.year && /^\d{4}$/.test(params.year)) {
    where.year = Number(params.year);
  }

  if (params.uploaderId) {
    where.uploaderId = params.uploaderId;
  }

  if (q) {
    const parsedYear = /^\d{4}$/.test(q) ? Number(q) : null;
    const orFilters: Prisma.DocumentWhereInput[] = [
      { title: { contains: q, mode: "insensitive" } },
      { authors: { contains: q, mode: "insensitive" } },
      { keywords: { contains: q, mode: "insensitive" } },
      { abstract: { contains: q, mode: "insensitive" } },
      { programStudi: { contains: q, mode: "insensitive" } },
    ];
    if (parsedYear !== null) {
      orFilters.push({ year: parsedYear });
    }
    where.OR = orFilters;
  }

  let orderBy: Prisma.DocumentOrderByWithRelationInput[] = [{ createdAt: "desc" }];
  if (params.sort === "mostViewed") {
    orderBy = [{ viewCount: "desc" }, { createdAt: "desc" }];
  }

  const [total, rawDocs, yearRows] = await Promise.all([
    prisma.document.count({ where }),
    prisma.document.findMany({
      where,
      orderBy,
      skip: params.sort === "topRated" ? 0 : (page - 1) * limit,
      take: params.sort === "topRated" ? undefined : limit,
      include: {
        uploader: { select: { id: true, name: true } },
        ratings: { select: { value: true } },
        _count: { select: { comments: true } },
        bookmarks: currentUserId
          ? { where: { userId: currentUserId }, select: { id: true } }
          : false,
      },
    }),
    prisma.document.findMany({
      distinct: ["year"],
      select: { year: true },
      orderBy: { year: "desc" },
    }),
  ]);

  let mapped: DocumentCardItem[] = rawDocs.map((doc) => {
    const ratingCount = doc.ratings.length;
    const avg =
      ratingCount > 0
        ? Number((doc.ratings.reduce((sum, r) => sum + r.value, 0) / ratingCount).toFixed(1))
        : null;

    return {
      id: doc.id,
      title: doc.title,
      authors: doc.authors,
      year: doc.year,
      abstract: doc.abstract,
      keywords: doc.keywords,
      category: doc.category,
      programStudi: doc.programStudi,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      viewCount: doc.viewCount,
      downloadCount: doc.downloadCount,
      createdAt: doc.createdAt.toISOString(),
      uploader: doc.uploader,
      averageRating: avg,
      ratingCount,
      commentCount: doc._count.comments,
      isBookmarked: Array.isArray(doc.bookmarks) ? doc.bookmarks.length > 0 : false,
    };
  });

  if (params.sort === "topRated") {
    mapped.sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || b.ratingCount - a.ratingCount);
    mapped = mapped.slice((page - 1) * limit, page * limit);
  }

  return {
    items: mapped,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    availableYears: yearRows.map((y) => y.year),
  };
}

export async function getRepositoryStatistics() {
  const [totalDocs, totalUsers, totalsAgg, categoryGroups, programGroups] = await Promise.all([
    prisma.document.count(),
    prisma.user.count(),
    prisma.document.aggregate({
      _sum: { viewCount: true, downloadCount: true },
    }),
    prisma.document.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.document.groupBy({
      by: ["programStudi"],
      _count: { _all: true },
    }),
  ]);

  const byCategory = DOCUMENT_CATEGORIES.map((category) => {
    const found = categoryGroups.find((g) => g.category === category);
    return {
      category,
      count: found?._count._all ?? 0,
    };
  });

  const byProgram = FST_PROGRAMS.map((programStudi) => {
    const found = programGroups.find((g) => g.programStudi === programStudi);
    return {
      programStudi,
      count: found?._count._all ?? 0,
    };
  });

  return {
    totalDocs,
    totalUsers,
    totalViews: totalsAgg._sum.viewCount ?? 0,
    totalDownloads: totalsAgg._sum.downloadCount ?? 0,
    byCategory,
    byProgram,
  };
}
