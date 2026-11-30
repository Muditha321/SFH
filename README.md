# Sports For Humanity — Digital Book Reader & Publisher

An editorial, minimalist web application themed for **Sports For Humanity (SFH)**, built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, ready to deploy on **Vercel**.

## Features

- **Direct Interactive PDF Reader**: Opens directly into the embedded `<iframe>` PDF reader with page navigation (`Previous`, direct page jump, `Next`), zoom presets (`Fit Width`, `75%`, `100%`, `125%`, `150%`, `200%`), wide-reader toggle, and a fallback link to open the PDF in a new browser tab if embedded PDFs are blocked.
- **Book Showcase Panel**: Displays the book cover (with a Sports For Humanity typographic placeholder featuring the SFH logo when no image is set), title, subtitle, author, publication date, synopsis, and key metadata (page count, edition, language).
- **Publish / Update Book Modal**: Edit book metadata, paste a cover URL or choose a local cover image, and upload a local `.pdf` file via `<input type="file" accept="application/pdf" />` using `URL.createObjectURL` for instant live preview.
- **Bundled Edition**: Loads `public/Update.pdf` (39 pages) directly into the embedded reader on startup.

## Project Structure

```text
app/
  globals.css          # Tailwind CSS v4 theme tokens & typography
  layout.tsx           # Google Fonts (Newsreader, Plus Jakarta Sans, JetBrains Mono)
  page.tsx             # Server entry rendering BookPublisherApp
components/
  BookPublisherApp.tsx # Client state coordinator & blob URL cleanup
  BookShowcase.tsx     # Book cover, synopsis & metadata panel
  Header.tsx           # SFH masthead & Publish / Edit trigger
  Icons.tsx            # Inline SVG icons
  PdfReader.tsx        # Direct embedded PDF viewer + controls + fallback
  PublishBookModal.tsx # Creator/publisher modal form
  SfhLogo.tsx          # Upright Sports For Humanity vector logo & emblem
lib/
  default-book.ts      # Initial SFH book data & PDF fragment helpers
  storage.ts           # Local preview helpers + backend integration guide
types/
  book.ts              # Shared TypeScript interfaces
public/
  Update.pdf           # Default 39-page Sports For Humanity PDF edition
```

## Connecting Cloud Storage & Persistence

See [`lib/storage.ts`](lib/storage.ts) and [`components/PublishBookModal.tsx`](components/PublishBookModal.tsx) for marked integration points to wire up:

- **Vercel Blob** (`@vercel/blob`) via an `app/api/upload/route.ts` Route Handler
- **AWS S3** via presigned PUT URLs
- **Supabase Storage** (`supabase.storage.from("book-pdfs").upload(...)`) + Postgres metadata persistence

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Verification & Vercel Deployment

```bash
npm run typecheck
npm run lint
npm run build
```
