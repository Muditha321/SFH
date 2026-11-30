"use client";

import { useState } from "react";
import type { BookMetadata, ZoomOption } from "@/types/book";
import { buildPdfViewerUrl, ZOOM_OPTIONS } from "@/lib/default-book";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  MaximizeIcon,
  MinimizeIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/Icons";

interface PdfReaderProps {
  book: BookMetadata;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const ZOOM_STEPS: ZoomOption[] = ["75", "100", "125", "150", "200"];

export function PdfReader({
  book,
  isExpanded,
  onToggleExpand,
}: PdfReaderProps) {
  const [page, setPage] = useState<number>(1);
  const [zoom, setZoom] = useState<ZoomOption>("fit-width");
  const [showFallbackNotice, setShowFallbackNotice] = useState<boolean>(false);

  const maxPages = book.pageCount > 0 ? book.pageCount : 999;
  const activePage = Math.min(Math.max(1, page), maxPages);

  const viewerUrl = buildPdfViewerUrl(book.pdfUrl, activePage, zoom);
  const iframeKey = `${book.pdfUrl}::${activePage}::${zoom}`;

  const handlePrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setPage((prev) => Math.min(maxPages, prev + 1));
  };

  const handlePageInputChange = (value: string) => {
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) return;
    setPage(Math.min(Math.max(1, parsed), maxPages));
  };

  const handleZoomOut = () => {
    if (zoom === "fit-width") {
      setZoom("100");
      return;
    }
    const idx = ZOOM_STEPS.indexOf(zoom);
    if (idx > 0) {
      setZoom(ZOOM_STEPS[idx - 1]);
    }
  };

  const handleZoomIn = () => {
    if (zoom === "fit-width") {
      setZoom("125");
      return;
    }
    const idx = ZOOM_STEPS.indexOf(zoom);
    if (idx >= 0 && idx < ZOOM_STEPS.length - 1) {
      setZoom(ZOOM_STEPS[idx + 1]);
    }
  };

  const canZoomOut = zoom !== ZOOM_STEPS[0];
  const canZoomIn = zoom !== ZOOM_STEPS[ZOOM_STEPS.length - 1];

  return (
    <section id="reader" aria-labelledby="reader-heading">
      {/* Compact Reader Header */}
      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#08A4E4]">
            Digital Reader
          </p>
          <h2
            id="reader-heading"
            className="font-serif text-xl font-medium tracking-tight text-slate-900 sm:text-2xl"
          >
            {book.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowFallbackNotice((prev) => !prev)}
          className="self-start text-xs text-slate-500 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#41577E] sm:self-auto"
        >
          {showFallbackNotice ? "Hide browser help" : "PDF not displaying?"}
        </button>
      </div>

      {/* Expandable fallback banner if a browser blocks embedded PDFs */}
      {showFallbackNotice ? (
        <div
          role="note"
          className="mb-4 flex flex-col justify-between gap-3 rounded-xl border border-[#F48B22]/40 bg-[#F48B22]/8 p-4 text-sm text-slate-800 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-medium text-slate-900">
              Browser blocked or didn&apos;t render the embedded PDF?
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Some mobile browsers and privacy extensions disable inline PDF
              iframes. Open the document directly in a dedicated browser tab.
            </p>
          </div>
          <a
            href={book.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-[#41577E] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#344768] sm:self-auto"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            <span>Open PDF in New Tab</span>
          </a>
        </div>
      ) : null}

      {/* Reader Shell */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_16px_44px_-18px_rgba(65,87,126,0.22)]">
        {/* Reader Control Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 sm:px-5">
          {/* Page Navigation */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={activePage <= 1}
              aria-label="Previous page"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#41577E]/40 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 rounded-lg border border-slate-300/80 bg-white px-2.5 py-1 text-xs text-slate-600">
              <label htmlFor="pdf-page-input" className="font-mono">
                Page
              </label>
              <input
                id="pdf-page-input"
                type="number"
                min={1}
                max={maxPages}
                value={activePage}
                onChange={(e) => handlePageInputChange(e.target.value)}
                aria-label="Current page number"
                className="w-11 rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-center font-mono text-xs font-medium text-slate-900 focus:border-[#41577E] focus:outline-none"
              />
              {book.pageCount > 0 ? (
                <span className="font-mono text-slate-400">
                  / {book.pageCount}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={book.pageCount > 0 && activePage >= book.pageCount}
              aria-label="Next page"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#41577E]/40 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={!canZoomOut}
              aria-label="Zoom out"
              title="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#41577E]/40 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOutIcon className="h-4 w-4" />
            </button>

            <label htmlFor="pdf-zoom-select" className="sr-only">
              Zoom level
            </label>
            <select
              id="pdf-zoom-select"
              value={zoom}
              onChange={(e) => setZoom(e.target.value as ZoomOption)}
              className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-[#41577E] focus:outline-none"
            >
              {ZOOM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={!canZoomIn}
              aria-label="Zoom in"
              title="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:border-[#41577E]/40 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomInIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Expand & Direct Tab Fallback */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleExpand}
              aria-label={isExpanded ? "Exit wide reader" : "Expand reader"}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 lg:inline-flex"
            >
              {isExpanded ? (
                <>
                  <MinimizeIcon className="h-3.5 w-3.5" />
                  <span>Compact Height</span>
                </>
              ) : (
                <>
                  <MaximizeIcon className="h-3.5 w-3.5" />
                  <span>Expand Height</span>
                </>
              )}
            </button>

            <a
              href={book.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#41577E] transition-colors hover:bg-slate-100"
            >
              <ExternalLinkIcon className="h-3.5 w-3.5" />
              <span>Open in New Tab</span>
            </a>
          </div>
        </div>

        {/* Embedded PDF Frame */}
        <div className="relative bg-slate-100">
          <iframe
            key={iframeKey}
            src={viewerUrl}
            title={`PDF Reader: ${book.title}`}
            className={`w-full border-0 bg-white transition-[height] duration-300 ${
              isExpanded
                ? "h-[82vh] min-h-[640px]"
                : "h-[74vh] min-h-[520px] sm:min-h-[620px]"
            }`}
          />
        </div>

        {/* Persistent Fallback Footer inside Reader */}
        <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-5">
          <span>
            Viewing{" "}
            <strong className="font-medium text-slate-700">
              {book.pdfFileName}
            </strong>
            {book.pdfSourceType === "local-file"
              ? " (local browser object URL)"
              : ""}
          </span>
          <a
            href={book.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#41577E] underline decoration-slate-300 underline-offset-4 hover:decoration-[#41577E]"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            <span>Fallback: Open PDF in browser tab</span>
          </a>
        </div>
      </div>
    </section>
  );
}
