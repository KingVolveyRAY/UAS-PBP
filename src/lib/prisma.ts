import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function isDirectoryWritable(dirPath: string): boolean {
  try {
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function resolveDatasourceUrl(): string {
  const envUrl = process.env.DATABASE_URL?.trim();
  const localPrismaDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "prisma");
  const bundledDb = path.join(localPrismaDir, "dev.db");

  const isServerlessReadOnly =
    process.env.VERCEL === "1" || !isDirectoryWritable(localPrismaDir);

  if (isServerlessReadOnly) {
    const tmpDb = path.join(os.tmpdir(), "fst-repo-dev.db");
    if (!fs.existsSync(tmpDb) && fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, tmpDb);
    }
    if (envUrl && envUrl.startsWith("file:/tmp/")) {
      return envUrl;
    }
    return `file:${tmpDb}`;
  }

  if (envUrl && envUrl.startsWith("file:") && !envUrl.startsWith("file:./")) {
    return envUrl;
  }

  return `file:${bundledDb}`;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: resolveDatasourceUrl(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
