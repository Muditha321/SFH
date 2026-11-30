"use client";

import { EditIcon } from "@/components/Icons";
import { SfhLogo } from "@/components/SfhLogo";

interface HeaderProps {
  bookTitle: string;
  onOpenPublisher: () => void;
}

export function Header({ bookTitle, onOpenPublisher }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      {/* Five-color SFH accent bar */}
      <div className="grid h-1 w-full grid-cols-5" aria-hidden="true">
        <div className="bg-[#7363A8]" />
        <div className="bg-[#4EB59C]" />
        <div className="bg-[#08A4E4]" />
        <div className="bg-[#F48B22]" />
        <div className="bg-[#E85C9B]" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <a
          href="#reader"
          className="flex min-w-0 items-center gap-3 text-[#41577E]"
          aria-label="Sport For Humanity home"
        >
          <SfhLogo className="h-12 w-12 sm:h-14 sm:w-14" priority />
          <span className="hidden h-6 w-px bg-slate-200 md:inline-block" />
          <span className="hidden max-w-sm truncate text-xs font-medium text-slate-500 md:inline-block">
            {bookTitle}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 sm:gap-3"
        >
          <a
            href="#reader"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#41577E] sm:inline-block"
          >
            Reader
          </a>
          <a
            href="#overview"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#41577E] sm:inline-block"
          >
            About Edition
          </a>

          <button
            type="button"
            onClick={onOpenPublisher}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#41577E] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-all hover:bg-[#344768] active:scale-[0.99] sm:text-sm"
          >
            <EditIcon className="h-3.5 w-3.5" />
            <span>Publish / Edit</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
