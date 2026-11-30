"use client";

import { useState } from "react";
import type { BookMetadata } from "@/types/book";
import { DEFAULT_BOOK } from "@/lib/default-book";
import { Header } from "@/components/Header";
import { PdfReader } from "@/components/PdfReader";
import { SfhLogo } from "@/components/SfhLogo";

interface BookPublisherAppProps {
  initialBook?: BookMetadata;
}

export function BookPublisherApp({
  initialBook = DEFAULT_BOOK,
}: BookPublisherAppProps) {
  const [isReaderExpanded, setIsReaderExpanded] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <Header bookTitle={initialBook.title} />

      {/* Directly shows the full-width Interactive PDF Reader */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <PdfReader
          book={initialBook}
          isExpanded={isReaderExpanded}
          onToggleExpand={() => setIsReaderExpanded((prev) => !prev)}
        />
      </main>

      <footer className="border-t border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <SfhLogo className="h-9 w-9" />
            <span>
              <strong className="font-semibold text-[#41577E]">
                Sport For Humanity
              </strong>{" "}
              · Digital Publication Reader
            </span>
          </div>
          <p className="font-mono text-[11px] text-slate-400">
            Play Without Borders · Vercel Ready
          </p>
        </div>
      </footer>
    </div>
  );
}
