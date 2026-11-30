import type { BookMetadata, ZoomOption } from "@/types/book";

export const SAMPLE_PDF_PATH = "/Update.pdf";

export const DEFAULT_BOOK: BookMetadata = {
  title: "Play Without Borders: The Sports For Humanity Anthology",
  subtitle:
    "Field stories, inclusive coaching playbooks, and reflections on building community dignity through sport.",
  author: "Sports For Humanity Editorial Collective",
  publicationDate: "November 2026",
  synopsis:
    "Across every continent, shared play creates common ground before words are spoken. This annual Sports For Humanity publication brings together community coaches, adaptive sports innovators, and youth leaders dedicated to making every field open, safe, and welcoming.",
  pageCount: 39,
  edition: "2026 Annual Edition",
  language: "English",
  // Leave blank to display the Sports For Humanity typographic cover by default;
  // editors can add a cover URL or local image via Publish / Edit.
  coverUrl: "",
  pdfUrl: SAMPLE_PDF_PATH,
  pdfFileName: "Update.pdf",
  pdfFileSizeBytes: 22638746,
  pdfSourceType: "sample",
};

export const ZOOM_OPTIONS: ReadonlyArray<{ value: ZoomOption; label: string }> = [
  { value: "fit-width", label: "Fit Width" },
  { value: "75", label: "75%" },
  { value: "100", label: "100%" },
  { value: "125", label: "125%" },
  { value: "150", label: "150%" },
  { value: "200", label: "200%" },
];

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "Bundled PDF";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

/**
 * Builds an embedded PDF URL using standard PDF Open Parameters (#page, #zoom).
 * Hides native download/navpanes chrome where supported for a distraction-free reader.
 */
export function buildPdfViewerUrl(
  baseUrl: string,
  page: number,
  zoom: ZoomOption
): string {
  const cleanBase = baseUrl.split("#")[0];
  const safePage = Math.max(1, page);
  const zoomParam = zoom === "fit-width" ? "FitH" : zoom;
  return `${cleanBase}#page=${safePage}&zoom=${zoomParam}&toolbar=0&navpanes=0`;
}
