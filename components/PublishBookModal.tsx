"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { BookMetadata } from "@/types/book";
import {
  DEFAULT_BOOK,
  formatFileSize,
} from "@/lib/default-book";
import {
  saveBookMetadata,
  uploadCoverForPreview,
  uploadPdfForPreview,
} from "@/lib/storage";
import {
  CloseIcon,
  FileTextIcon,
  UploadIcon,
} from "@/components/Icons";

interface PublishBookModalProps {
  book: BookMetadata;
  onClose: () => void;
  onPublish: (updatedBook: BookMetadata, objectUrlsToTrack: string[]) => void;
}

export function PublishBookModal({
  book,
  onClose,
  onPublish,
}: PublishBookModalProps) {
  const [title, setTitle] = useState(book.title);
  const [subtitle, setSubtitle] = useState(book.subtitle);
  const [author, setAuthor] = useState(book.author);
  const [publicationDate, setPublicationDate] = useState(book.publicationDate);
  const [synopsis, setSynopsis] = useState(book.synopsis);
  const [pageCount, setPageCount] = useState(String(book.pageCount));
  const [edition, setEdition] = useState(book.edition);
  const [language, setLanguage] = useState(book.language);
  const [coverUrl, setCoverUrl] = useState(book.coverUrl);

  const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pdfInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handlePdfFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMsg("Please select a valid PDF file (.pdf).");
      event.target.value = "";
      return;
    }

    setSelectedPdfFile(file);
  };

  const handleCoverFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Cover file must be an image (PNG, JPG, WebP, etc.).");
      event.target.value = "";
      return;
    }

    setErrorMsg(null);
    setSelectedCoverFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Book title is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const trackedUrls: string[] = [];

      let nextPdfUrl = book.pdfUrl;
      let nextPdfFileName = book.pdfFileName;
      let nextPdfFileSize = book.pdfFileSizeBytes;
      let nextPdfSourceType = book.pdfSourceType;

      if (selectedPdfFile) {
        /**
         * BACKEND INTEGRATION POINT (PDF Upload):
         * ---------------------------------------
         * `uploadPdfForPreview(selectedPdfFile)` currently creates a local
         * `URL.createObjectURL(file)` for instant browser preview.
         *
         * To persist publicly on Vercel / cloud storage:
         * - Vercel Blob: POST `FormData` to `/api/upload` using `put()` from `@vercel/blob`
         * - AWS S3: Request a presigned PUT URL from `/api/s3-presign`, upload directly, and save the public URL
         * - Supabase Storage: Call `supabase.storage.from("book-pdfs").upload(...)` and retrieve its public URL
         */
        const storedPdf = await uploadPdfForPreview(selectedPdfFile);
        nextPdfUrl = storedPdf.url;
        nextPdfFileName = selectedPdfFile.name;
        nextPdfFileSize = selectedPdfFile.size;
        nextPdfSourceType = "local-file";
        if (storedPdf.isObjectUrl) {
          trackedUrls.push(storedPdf.url);
        }
      }

      let nextCoverUrl = coverUrl.trim();
      if (selectedCoverFile) {
        // BACKEND INTEGRATION POINT (Cover Image Upload):
        // Replace `uploadCoverForPreview` with a Vercel Blob / S3 / Supabase upload.
        const storedCover = await uploadCoverForPreview(selectedCoverFile);
        nextCoverUrl = storedCover.url;
        if (storedCover.isObjectUrl) {
          trackedUrls.push(storedCover.url);
        }
      }

      const parsedPages = Number.parseInt(pageCount, 10);
      const draftBook: BookMetadata = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        author: author.trim() || "Sports For Humanity",
        publicationDate: publicationDate.trim() || "2026",
        synopsis: synopsis.trim(),
        pageCount: Number.isNaN(parsedPages) || parsedPages < 0 ? 0 : parsedPages,
        edition: edition.trim() || "Annual Edition",
        language: language.trim() || "English",
        coverUrl: nextCoverUrl,
        pdfUrl: nextPdfUrl,
        pdfFileName: nextPdfFileName,
        pdfFileSizeBytes: nextPdfFileSize,
        pdfSourceType: nextPdfSourceType,
      };

      // BACKEND INTEGRATION POINT (Metadata Persistence):
      // `saveBookMetadata` can POST/PUT to `/api/books` (Postgres, Supabase, KV, etc.).
      const savedBook = await saveBookMetadata(draftBook);
      onPublish(savedBook, trackedUrls);
      onClose();
    } catch {
      setErrorMsg("Could not process book update. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetToSample = () => {
    setTitle(DEFAULT_BOOK.title);
    setSubtitle(DEFAULT_BOOK.subtitle);
    setAuthor(DEFAULT_BOOK.author);
    setPublicationDate(DEFAULT_BOOK.publicationDate);
    setSynopsis(DEFAULT_BOOK.synopsis);
    setPageCount(String(DEFAULT_BOOK.pageCount));
    setEdition(DEFAULT_BOOK.edition);
    setLanguage(DEFAULT_BOOK.language);
    setCoverUrl(DEFAULT_BOOK.coverUrl);
    setSelectedPdfFile(null);
    setSelectedCoverFile(null);
    setErrorMsg(null);
    if (pdfInputRef.current) {
      pdfInputRef.current.value = "";
    }
    onPublish(DEFAULT_BOOK, []);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* SFH Accent Bar */}
        <div className="grid h-1 w-full grid-cols-5" aria-hidden="true">
          <div className="bg-[#7363A8]" />
          <div className="bg-[#4EB59C]" />
          <div className="bg-[#08A4E4]" />
          <div className="bg-[#F48B22]" />
          <div className="bg-[#E85C9B]" />
        </div>

        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#08A4E4]">
              Sports For Humanity Studio
            </p>
            <h2
              id="publish-modal-title"
              className="font-serif text-xl font-medium text-slate-900"
            >
              Publish or Update Book
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6">
          {errorMsg ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* PDF File Upload Dropzone */}
          <div>
            <label
              htmlFor="pdf-file-upload"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600"
            >
              PDF Publication File
            </label>
            <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 transition-colors hover:border-[#41577E]/50">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#41577E]/10 text-[#41577E]">
                    <FileTextIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {selectedPdfFile
                        ? selectedPdfFile.name
                        : book.pdfFileName}
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      {selectedPdfFile
                        ? `${formatFileSize(selectedPdfFile.size)} · Ready for instant local preview`
                        : `${formatFileSize(book.pdfFileSizeBytes)} · Currently active`}
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="pdf-file-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#41577E] transition-colors hover:bg-slate-100"
                >
                  <UploadIcon className="h-3.5 w-3.5" />
                  <span>{selectedPdfFile ? "Change PDF" : "Select PDF"}</span>
                </label>
                <input
                  ref={pdfInputRef}
                  id="pdf-file-upload"
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfFileChange}
                  className="sr-only"
                />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                Uses <code className="font-mono text-slate-700">URL.createObjectURL</code>{" "}
                for zero-latency browser preview. Wire{" "}
                <code className="font-mono text-slate-700">lib/storage.ts</code>{" "}
                to Vercel Blob, AWS S3, or Supabase Storage for hosted publishing.
              </p>
            </div>
          </div>

          {/* Core Metadata Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="book-title-input"
                className="block text-xs font-medium text-slate-700"
              >
                Book Title <span className="text-[#E85C9B]">*</span>
              </label>
              <input
                id="book-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Play Without Borders"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="book-subtitle-input"
                className="block text-xs font-medium text-slate-700"
              >
                Subtitle
              </label>
              <input
                id="book-subtitle-input"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="A concise subtitle or tagline"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-author-input"
                className="block text-xs font-medium text-slate-700"
              >
                Author / Publisher
              </label>
              <input
                id="book-author-input"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author full name"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-date-input"
                className="block text-xs font-medium text-slate-700"
              >
                Publication Date
              </label>
              <input
                id="book-date-input"
                type="text"
                value={publicationDate}
                onChange={(e) => setPublicationDate(e.target.value)}
                placeholder="e.g. November 2026"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="book-synopsis-input"
                className="block text-xs font-medium text-slate-700"
              >
                Short Synopsis / Description
              </label>
              <textarea
                id="book-synopsis-input"
                rows={3}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Brief summary of the publication..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-pages-input"
                className="block text-xs font-medium text-slate-700"
              >
                Page Count
              </label>
              <input
                id="book-pages-input"
                type="number"
                min={1}
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-edition-input"
                className="block text-xs font-medium text-slate-700"
              >
                Edition
              </label>
              <input
                id="book-edition-input"
                type="text"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="e.g. 2026 Annual Edition"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-language-input"
                className="block text-xs font-medium text-slate-700"
              >
                Language
              </label>
              <input
                id="book-language-input"
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="e.g. English"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#41577E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-cover-url-input"
                className="block text-xs font-medium text-slate-700"
              >
                Cover Image URL{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="book-cover-url-input"
                  type="url"
                  value={coverUrl}
                  onChange={(e) => {
                    setCoverUrl(e.target.value);
                    setSelectedCoverFile(null);
                  }}
                  placeholder="https://... (blank uses SFH cover)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#41577E] focus:outline-none"
                />
                {coverUrl || selectedCoverFile ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCoverUrl("");
                      setSelectedCoverFile(null);
                    }}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-600 hover:bg-slate-100"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label
                  htmlFor="cover-file-upload"
                  className="cursor-pointer text-[11px] font-medium text-[#41577E] underline decoration-[#41577E]/40 underline-offset-2 hover:text-[#08A4E4]"
                >
                  {selectedCoverFile
                    ? `Selected image: ${selectedCoverFile.name}`
                    : "Or choose a local cover image"}
                </label>
                <input
                  id="cover-file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  className="sr-only"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleResetToSample}
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              Reset to Sample Edition
            </button>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-[#41577E] px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#344768] disabled:opacity-50"
              >
                {isSubmitting ? "Updating..." : "Save & Live Preview"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
