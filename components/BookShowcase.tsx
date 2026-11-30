"use client";

import { useState } from "react";
import type { BookMetadata } from "@/types/book";
import { formatFileSize } from "@/lib/default-book";
import { EditIcon, FileTextIcon } from "@/components/Icons";
import { SfhLogo } from "@/components/SfhLogo";

interface BookShowcaseProps {
  book: BookMetadata;
  onOpenPublisher: () => void;
}

export function BookShowcase({ book, onOpenPublisher }: BookShowcaseProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasValidCover =
    Boolean(book.coverUrl.trim()) && failedUrl !== book.coverUrl;

  return (
    <aside
      id="overview"
      aria-labelledby="book-title"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Book Cover */}
      <div className="mx-auto max-w-[230px] lg:max-w-[250px]">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-r-xl rounded-l-sm border border-slate-200 bg-slate-50 shadow-[0_14px_32px_-12px_rgba(65,87,126,0.25)]">
          {/* Subtle spine shading */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 bg-gradient-to-r from-slate-950/15 via-slate-900/5 to-transparent"
          />

          {hasValidCover ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={book.coverUrl}
              alt={`Cover of ${book.title}`}
              onError={() => setFailedUrl(book.coverUrl)}
              className="h-full w-full object-cover"
            />
          ) : (
            /* Sports For Humanity Typographic Placeholder Cover */
            <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-white via-[#F6F9FC] to-[#EBF2F8] p-5 pl-6 text-slate-900">
              <div>
                <div className="grid h-1 w-full grid-cols-5 overflow-hidden rounded-full">
                  <span className="bg-[#7363A8]" />
                  <span className="bg-[#4EB59C]" />
                  <span className="bg-[#08A4E4]" />
                  <span className="bg-[#F48B22]" />
                  <span className="bg-[#E85C9B]" />
                </div>
                <div className="mt-4 flex justify-center">
                  <SfhLogo className="h-24 w-24" />
                </div>
              </div>

              <div className="my-auto py-3 text-center">
                <h2 className="font-serif text-lg font-medium leading-snug tracking-tight text-[#2B3B58]">
                  {book.title || "Untitled Publication"}
                </h2>
                {book.subtitle ? (
                  <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                    {book.subtitle}
                  </p>
                ) : null}
              </div>

              <div className="border-t border-slate-200 pt-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#41577E]">
                  {book.author || "Sports For Humanity"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {book.publicationDate || "2026"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Badges & Title */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[#08A4E4]/25 bg-[#08A4E4]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#2C6B9E]">
            {book.edition || "Edition"}
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {book.publicationDate || "—"}
          </span>
          {book.pdfSourceType === "local-file" ? (
            <span className="inline-flex items-center rounded-full border border-[#4EB59C]/30 bg-[#4EB59C]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#267360]">
              Local Preview
            </span>
          ) : null}
        </div>

        <h1
          id="book-title"
          className="mt-3 font-serif text-2xl font-medium leading-snug tracking-tight text-slate-900"
        >
          {book.title}
        </h1>

        {book.subtitle ? (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {book.subtitle}
          </p>
        ) : null}

        <p className="mt-3 text-xs text-slate-500">
          By{" "}
          <span className="font-semibold text-[#41577E]">
            {book.author || "Sports For Humanity"}
          </span>
        </p>
      </div>

      {/* Synopsis */}
      <div className="mt-5 border-t border-slate-200/80 pt-4">
        <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
          Synopsis
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {book.synopsis || "No synopsis provided for this edition yet."}
        </p>
      </div>

      {/* Key Metadata */}
      <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Pages
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {book.pageCount > 0 ? book.pageCount : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Edition
          </dt>
          <dd className="mt-0.5 truncate text-sm font-semibold text-slate-900" title={book.edition}>
            {book.edition || "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Language
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {book.language || "—"}
          </dd>
        </div>
      </dl>

      {/* File info & Edit action (no download or share) */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
          <FileTextIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate font-mono">{book.pdfFileName}</span>
          <span className="shrink-0 font-mono text-slate-400">
            ({formatFileSize(book.pdfFileSizeBytes)})
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenPublisher}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#41577E] transition-colors hover:border-[#41577E]/40 hover:bg-slate-50"
        >
          <EditIcon className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>
      </div>
    </aside>
  );
}
