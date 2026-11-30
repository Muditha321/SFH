"use client";

import { SfhLogo } from "@/components/SfhLogo";

interface HeaderProps {
  bookTitle: string;
}

export function Header({ bookTitle }: HeaderProps) {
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
        <div className="flex min-w-0 items-center gap-3 text-[#41577E]">
          <SfhLogo className="h-12 w-12 sm:h-14 sm:w-14" priority />
          <span className="hidden h-6 w-px bg-slate-200 sm:inline-block" />
          <span className="hidden truncate text-xs font-medium text-slate-600 sm:inline-block sm:text-sm">
            {bookTitle}
          </span>
        </div>
      </div>
    </header>
  );
}
