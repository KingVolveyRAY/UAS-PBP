"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FullscreenIcon,
  PdfIcon,
  PrintIcon,
  RefreshIcon,
  RotateIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./Icons";

interface DrivePdfViewerProps {
  fileUrl: string;
  downloadUrl: string;
  title: string;
  fileName: string;
  locale: "id" | "en";
  onDownloadClick?: () => void;
}

interface PdfDocProxyLike {
  numPages: number;
  getPage: (pageNum: number) => Promise<{
    getViewport: (params: { scale: number; rotation?: number }) => {
      width: number;
      height: number;
    };
    render: (params: {
      canvasContext: CanvasRenderingContext2D;
      viewport: { width: number; height: number };
      transform?: number[];
    }) => { promise: Promise<void>; cancel: () => void };
  }>;
  destroy: () => Promise<void>;
}

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 380, damping: 28 };
const ZOOM_STEPS = [0.6, 0.75, 0.9, 1.0, 1.15, 1.3, 1.5, 1.75, 2.0];

function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  scale,
  rotation,
  fitWidth,
  containerWidth,
  onVisible,
}: {
  pdfDoc: PdfDocProxyLike;
  pageNumber: number;
  scale: number;
  rotation: number;
  fitWidth: boolean;
  containerWidth: number;
  onVisible: (pageNum: number) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            onVisible(pageNumber);
          }
        }
      },
      { threshold: [0.45, 0.7] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageNumber, onVisible]);

  useEffect(() => {
    let active = true;
    let renderTask: { promise: Promise<void>; cancel: () => void } | null = null;

    async function draw() {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (!active) return;

        const baseViewport = page.getViewport({ scale: 1, rotation });
        const targetCssWidth = Math.max(260, containerWidth - 36);
        const computedScale = fitWidth
          ? Math.min(2.2, Math.max(0.45, targetCssWidth / baseViewport.width))
          : scale;

        const viewport = page.getViewport({ scale: computedScale, rotation });
        const canvas = canvasRef.current;
        if (!canvas || !active) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvasContext: ctx,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });

        await renderTask.promise;
        if (active) setRendered(true);
      } catch {
        // Ignore cancelled render tasks during rapid zoom/rotate updates
      }
    }

    void draw();
    return () => {
      active = false;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancel error
        }
      }
    };
  }, [pdfDoc, pageNumber, scale, rotation, fitWidth, containerWidth]);

  return (
    <div
      ref={wrapperRef}
      data-pdf-page={pageNumber}
      className="relative mx-auto flex flex-col items-center"
    >
      <div className="relative rounded-md bg-white shadow-[0_10px_30px_rgba(0,0,0,0.42)] ring-1 ring-black/15 overflow-hidden">
        {!rendered ? (
          <div className="w-[min(82vw,680px)] h-[480px] bg-white/95 animate-pulse flex items-center justify-center text-xs font-mono text-neutral-500">
            Page {pageNumber}...
          </div>
        ) : null}
        <canvas
          ref={canvasRef}
          className={`block max-w-none ${rendered ? "opacity-100" : "opacity-0 absolute inset-0"}`}
        />
      </div>
      <span className="mt-2 font-mono text-[11px] text-neutral-400 select-none">
        {pageNumber}
      </span>
    </div>
  );
}

export function DrivePdfViewer({
  fileUrl,
  downloadUrl,
  title,
  fileName,
  locale,
  onDownloadClick,
}: DrivePdfViewerProps) {
  const viewerShellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [pdfDoc, setPdfDoc] = useState<PdfDocProxyLike | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");

  const [fitWidth, setFitWidth] = useState(true);
  const [scale, setScale] = useState(1.1);
  const [rotation, setRotation] = useState(0);
  const [containerWidth, setContainerWidth] = useState(760);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Measure available stage width for responsive Fit-to-Width rendering
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateWidth = () => {
      setContainerWidth(Math.max(300, stage.clientWidth));
    };
    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Track native fullscreen changes
  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Load PDF binary via fetch -> pdfjs-dist worker
  useEffect(() => {
    let cancelled = false;
    let loadedDoc: PdfDocProxyLike | null = null;

    async function loadPdf() {
      setLoading(true);
      setError(null);
      setNumPages(0);
      setCurrentPage(1);
      setPageInput("1");

      try {
        const res = await fetch(fileUrl, { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const bytes = await res.arrayBuffer();
        if (cancelled) return;

        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(bytes),
        });
        const doc = (await loadingTask.promise) as unknown as PdfDocProxyLike;
        if (cancelled) {
          await doc.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : "Error";
          setError(
            locale === "id"
              ? `Tidak dapat memuat berkas PDF (${msg}). Coba muat ulang atau buka di tab baru.`
              : `Unable to load PDF file (${msg}). Try reloading or opening in a new tab.`
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPdf();
    return () => {
      cancelled = true;
      if (loadedDoc) {
        void loadedDoc.destroy();
      }
    };
  }, [fileUrl, locale, reloadKey]);

  const handlePageVisible = useCallback((pageNum: number) => {
    setCurrentPage(pageNum);
    setPageInput(String(pageNum));
  }, []);

  function jumpToPage(target: number) {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, target));
    setCurrentPage(clamped);
    setPageInput(String(clamped));
    const el = stageRef.current?.querySelector<HTMLElement>(
      `[data-pdf-page="${clamped}"]`
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleZoomOut() {
    setFitWidth(false);
    setScale((prev) => {
      const lower = [...ZOOM_STEPS].reverse().find((z) => z < prev - 0.01);
      return lower ?? ZOOM_STEPS[0];
    });
  }

  function handleZoomIn() {
    setFitWidth(false);
    setScale((prev) => {
      const higher = ZOOM_STEPS.find((z) => z > prev + 0.01);
      return higher ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
    });
  }

  function handleToggleFullscreen() {
    const shell = viewerShellRef.current;
    if (!shell) return;
    if (!document.fullscreenElement) {
      void shell.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  }

  function handlePrint() {
    const printWin = window.open(fileUrl, "_blank", "noopener,noreferrer");
    if (printWin) {
      printWin.focus();
    }
  }

  const displayZoomLabel = fitWidth
    ? locale === "id"
      ? "Pas Lebar"
      : "Fit Width"
    : `${Math.round(scale * 100)}%`;

  return (
    <div
      ref={viewerShellRef}
      className={`relative flex flex-col rounded-[24px] overflow-hidden border border-[var(--md-outline-variant)]/85 bg-[#1f2220] text-[#e8eae6] md-elevation-2 ${
        isFullscreen ? "rounded-none h-screen" : ""
      }`}
    >
      {/* Google Drive-style Top Floating Dark Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-[#181a18]/95 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#2a3f34] text-[#9cd1b5] shrink-0">
            <PdfIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-semibold text-white truncate" title={title}>
              {fileName}
            </div>
            <div className="text-[11px] font-mono text-neutral-400">
              {numPages > 0
                ? locale === "id"
                  ? `Halaman ${currentPage} dari ${numPages}`
                  : `Page ${currentPage} of ${numPages}`
                : locale === "id"
                ? "Pratinjau Dokumen PDF"
                : "PDF Document Preview"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={() => setRotation((r) => (r + 90) % 360)}
            title={locale === "id" ? "Putar 90 derajat" : "Rotate 90 deg"}
            aria-label={locale === "id" ? "Putar halaman" : "Rotate page"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-neutral-200 hover:bg-white/12 transition-[background-color] duration-150 cursor-pointer"
          >
            <RotateIcon className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={handlePrint}
            title={locale === "id" ? "Cetak / Buka PDF" : "Print / Open PDF"}
            aria-label={locale === "id" ? "Cetak PDF" : "Print PDF"}
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full text-neutral-200 hover:bg-white/12 transition-[background-color] duration-150 cursor-pointer"
          >
            <PrintIcon className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={handleToggleFullscreen}
            title={locale === "id" ? "Layar Penuh" : "Fullscreen"}
            aria-label={locale === "id" ? "Layar penuh" : "Toggle fullscreen"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-neutral-200 hover:bg-white/12 transition-[background-color] duration-150 cursor-pointer"
          >
            <FullscreenIcon className="w-4 h-4" />
          </motion.button>

          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={locale === "id" ? "Buka di Tab Baru" : "Open in New Tab"}
            aria-label={locale === "id" ? "Buka di Tab Baru" : "Open in New Tab"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-neutral-200 hover:bg-white/12 transition-[background-color] duration-150"
          >
            <ExternalLinkIcon className="w-4 h-4" />
          </a>

          <a
            href={downloadUrl}
            onClick={onDownloadClick}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-[#9cd1b5] text-[#053220] text-xs font-semibold hover:bg-[#b5e1c9] transition-[background-color] duration-150 ml-1"
          >
            <DownloadIcon className="w-4 h-4" />
            <span className="hidden sm:inline">
              {locale === "id" ? "Unduh" : "Download"}
            </span>
          </a>
        </div>
      </div>

      {/* Scrollable Google Drive Canvas Stage */}
      <div
        ref={stageRef}
        data-lenis-prevent
        className={`relative flex-1 overflow-auto px-3 sm:px-6 pt-5 pb-20 bg-[#232624] ${
          isFullscreen ? "h-full" : "h-[520px] sm:h-[680px]"
        }`}
      >
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-center py-12">
            <div className="w-11 h-11 rounded-full border-[3px] border-[#9cd1b5]/30 border-t-[#9cd1b5] animate-spin" />
            <div className="text-sm font-medium text-neutral-300">
              {locale === "id"
                ? "Menyiapkan pratinjau halaman PDF..."
                : "Preparing PDF page preview..."}
            </div>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-center max-w-md mx-auto py-12">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-300 flex items-center justify-center">
              <PdfIcon className="w-6 h-6" />
            </div>
            <p className="text-sm text-neutral-200 leading-relaxed">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-[#9cd1b5] text-[#053220] text-xs font-semibold cursor-pointer"
              >
                <RefreshIcon className="w-4 h-4" />
                <span>{locale === "id" ? "Muat Ulang" : "Retry"}</span>
              </button>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
              >
                <ExternalLinkIcon className="w-4 h-4" />
                <span>{locale === "id" ? "Buka di Tab Baru" : "Open in New Tab"}</span>
              </a>
            </div>
          </div>
        ) : pdfDoc ? (
          <div className="flex flex-col gap-5 items-center">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfPageCanvas
                key={`${pageNum}-${reloadKey}`}
                pdfDoc={pdfDoc}
                pageNumber={pageNum}
                scale={scale}
                rotation={rotation}
                fitWidth={fitWidth}
                containerWidth={containerWidth}
                onVisible={handlePageVisible}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Signature Google Drive Floating Bottom Pill */}
      {numPages > 0 && !loading && !error ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
          <div className="pointer-events-auto inline-flex items-center gap-1 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#151816]/92 backdrop-blur-md border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.45)] text-xs text-neutral-100">
            {/* Page Prev / Jump / Next */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              disabled={currentPage <= 1}
              onClick={() => jumpToPage(currentPage - 1)}
              aria-label={locale === "id" ? "Halaman sebelumnya" : "Previous page"}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/12 disabled:opacity-35 transition-[background-color] duration-150 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </motion.button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = Number(pageInput);
                if (Number.isFinite(parsed)) jumpToPage(parsed);
              }}
              className="inline-flex items-center gap-1.5 font-mono"
            >
              <input
                type="text"
                inputMode="numeric"
                aria-label={locale === "id" ? "Nomor halaman" : "Page number"}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ""))}
                onBlur={() => {
                  const parsed = Number(pageInput);
                  if (Number.isFinite(parsed) && parsed >= 1) jumpToPage(parsed);
                  else setPageInput(String(currentPage));
                }}
                className="w-9 h-7 text-center rounded-md bg-white/10 border border-white/15 text-xs font-mono text-white"
              />
              <span className="text-neutral-400">/ {numPages}</span>
            </form>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              disabled={currentPage >= numPages}
              onClick={() => jumpToPage(currentPage + 1)}
              aria-label={locale === "id" ? "Halaman berikutnya" : "Next page"}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/12 disabled:opacity-35 transition-[background-color] duration-150 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </motion.button>

            <span className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

            {/* Zoom Controls */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={handleZoomOut}
              aria-label={locale === "id" ? "Perkecil" : "Zoom out"}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/12 transition-[background-color] duration-150 cursor-pointer"
            >
              <ZoomOutIcon className="w-4 h-4" />
            </motion.button>

            <button
              type="button"
              onClick={() => {
                setFitWidth((f) => !f);
                setScale(1.1);
              }}
              title={locale === "id" ? "Sesuaikan lebar layar" : "Toggle Fit Width"}
              className="min-h-[28px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 font-mono text-[11px] font-semibold text-[#cbead7] transition-[background-color] duration-150 cursor-pointer"
            >
              {displayZoomLabel}
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={handleZoomIn}
              aria-label={locale === "id" ? "Perbesar" : "Zoom in"}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/12 transition-[background-color] duration-150 cursor-pointer"
            >
              <ZoomInIcon className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
