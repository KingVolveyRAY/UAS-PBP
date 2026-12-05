import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cwd = process.cwd();
  const bundledDb = path.join(/*turbopackIgnore: true*/ cwd, "prisma", "dev.db");
  const tmpDb = path.join(os.tmpdir(), "fst-repo-dev.db");
  const prismaClientDir = path.join(/*turbopackIgnore: true*/ cwd, "node_modules", ".prisma", "client");

  let prismaFiles: string[] = [];
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ prismaClientDir)) {
      prismaFiles = fs.readdirSync(/*turbopackIgnore: true*/ prismaClientDir);
    }
  } catch {
    prismaFiles = ["unreadable"];
  }

  let docCount: number | null = null;
  let dbError: string | null = null;
  try {
    docCount = await prisma.document.count();
  } catch (err) {
    dbError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  }

  return NextResponse.json({
    ok: dbError === null,
    vercel: process.env.VERCEL ?? null,
    nodeVersion: process.version,
    cwd,
    bundledDbExists: fs.existsSync(/*turbopackIgnore: true*/ bundledDb),
    bundledDbSize: fs.existsSync(/*turbopackIgnore: true*/ bundledDb)
      ? fs.statSync(/*turbopackIgnore: true*/ bundledDb).size
      : 0,
    tmpDbExists: fs.existsSync(tmpDb),
    tmpDbSize: fs.existsSync(tmpDb) ? fs.statSync(tmpDb).size : 0,
    prismaFiles,
    docCount,
    dbError,
  });
}
