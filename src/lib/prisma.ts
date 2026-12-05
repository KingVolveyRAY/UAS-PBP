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
  if (process.env.DATABASE_URL && !process.env.DATABASE_URL.startsWith("file:./")) {
    return process.env.DATABASE_URL;
  }

  const localPrismaDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "prisma");
  const bundledDb = path.join(localPrismaDir, "dev.db");

  const isServerlessReadOnly =
    process.env.VERCEL === "1" || !isDirectoryWritable(localPrismaDir);

  if (isServerlessReadOnly) {
    const tmpDb = path.join(os.tmpdir(), "fst-repo-dev.db");
    if (!fs.existsSync(tmpDb) && fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, tmpDb);
    }
    return `file:${tmpDb}`;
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
