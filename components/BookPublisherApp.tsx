"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BookMetadata } from "@/types/book";
import { DEFAULT_BOOK } from "@/lib/default-book";
import { Header } from "@/components/Header";
import { BookShowcase } from "@/components/BookShowcase";
import { PdfReader } from "@/components/PdfReader";
import { PublishBookModal } from "@/components/PublishBookModal";
import { SfhLogo } from "@/components/SfhLogo";

interface BookPublisherAppProps {
  initialBook?: BookMetadata;
}

export function BookPublisherApp({
  initialBook = DEFAULT_BOOK,
}: BookPublisherAppProps) {
  const [book, setBook] = useState<BookMetadata>(initialBook);
  const [isPublisherOpen, setIsPublisherOpen] = useState(false);
  const [isReaderExpanded, setIsReaderExpanded] = useState(false);

  const objectUrlsRef = useRef<Set<string>>(new Set());

  // Clean up any browser-created blob: URLs when the component unmounts
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handlePublish = useCallback(
    (updatedBook: BookMetadata, newObjectUrls: string[]) => {
      newObjectUrls.forEach((url) => objectUrlsRef.current.add(url));

      // Revoke old object URLs that are no longer referenced by the updated book
      objectUrlsRef.current.forEach((url) => {
        if (url !== updatedBook.pdfUrl && url !== updatedBook.coverUrl) {
          URL.revokeObjectURL(url);
          objectUrlsRef.current.delete(url);
        }
      });

      setBook(updatedBook);
    },
    []
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        bookTitle={book.title}
        onOpenPublisher={() => setIsPublisherOpen(true)}
      />

      {/* Directly displays the Interactive PDF Reader front-and-center */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-8">
          <div
            className={
              isReaderExpanded
                ? "order-1 lg:col-span-12"
                : "order-1 lg:order-2 lg:col-span-8"
            }
          >
            <PdfReader
              book={book}
              isExpanded={isReaderExpanded}
              onToggleExpand={() => setIsReaderExpanded((prev) => !prev)}
            />
          </div>

          <div
            className={
              isReaderExpanded
                ? "order-2 lg:col-span-12"
                : "order-2 lg:order-1 lg:col-span-4"
            }
          >
            <BookShowcase
              book={book}
              onOpenPublisher={() => setIsPublisherOpen(true)}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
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

      {isPublisherOpen ? (
        <PublishBookModal
          book={book}
          onClose={() => setIsPublisherOpen(false)}
          onPublish={handlePublish}
        />
      ) : null}
    </div>
  );
}
