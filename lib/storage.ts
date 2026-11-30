import type { BookMetadata } from "@/types/book";

/**
 * Storage & Publishing Integration Layer
 * --------------------------------------
 * Currently runs purely on the client using local object URLs (`URL.createObjectURL`)
 * so authors can preview PDFs and cover images instantaneously without backend setup.
 *
 * To persist published books across sessions and shareable URLs, replace or extend
 * `createLocalPreviewUrl` and `persistPublishedBook` with one of the providers below:
 *
 * 1. Vercel Blob (`@vercel/blob`)
 *    - Install: `npm install @vercel/blob`
 *    - Create a Route Handler at `app/api/upload/route.ts` using `handleUpload` or `put()`:
 *      ```ts
 *      import { put } from "@vercel/blob";
 *      const blob = await put(`books/${file.name}`, file, { access: "public" });
 *      return NextResponse.json({ url: blob.url });
 *      ```
 *    - Call `fetch("/api/upload", { method: "POST", body: formData })` below and return `blob.url`.
 *
 * 2. AWS S3 (Presigned PUT URL)
 *    - Create `app/api/s3-presign/route.ts` with `@aws-sdk/client-s3` & `@aws-sdk/s3-request-presigner`.
 *    - Request a short-lived presigned URL for `file.name` & `application/pdf`.
 *    - Upload directly from browser: `await fetch(presignedUrl, { method: "PUT", body: file, headers: { "Content-Type": "application/pdf" } })`.
 *    - Return the CloudFront or public S3 object URL.
 *
 * 3. Supabase Storage (`@supabase/supabase-js`)
 *    - Upload PDF:
 *      ```ts
 *      const { data, error } = await supabase.storage
 *        .from("book-pdfs")
 *        .upload(`public/${Date.now()}-${file.name}`, file, { contentType: "application/pdf", upsert: true });
 *      const { data: publicUrlData } = supabase.storage.from("book-pdfs").getPublicUrl(data.path);
 *      ```
 *    - Persist book metadata into a `books` table in Postgres (via Supabase, Prisma, or Drizzle).
 */

export interface StoredFileResult {
  url: string;
  isObjectUrl: boolean;
}

/**
 * Generates an instant browser-local object URL for live PDF or cover preview.
 * Swap this function body to upload to Vercel Blob, S3, or Supabase in production.
 */
export async function uploadPdfForPreview(file: File): Promise<StoredFileResult> {
  // BACKEND HOOK: Replace with `POST /api/upload` (Vercel Blob / S3 presigned URL / Supabase Storage)
  // when moving from local preview to persistent cloud publishing.
  const objectUrl = URL.createObjectURL(file);
  return {
    url: objectUrl,
    isObjectUrl: true,
  };
}

/**
 * Generates an instant local object URL for a cover image selected from disk.
 */
export async function uploadCoverForPreview(file: File): Promise<StoredFileResult> {
  // BACKEND HOOK: Upload cover image to Vercel Blob / S3 / Supabase Storage here.
  const objectUrl = URL.createObjectURL(file);
  return {
    url: objectUrl,
    isObjectUrl: true,
  };
}

/**
 * Persists metadata after editing/publishing.
 * Currently returns the updated metadata synchronously for React state;
 * wire this to `POST /api/books` or a Server Action to save to a database.
 */
export async function saveBookMetadata(book: BookMetadata): Promise<BookMetadata> {
  // BACKEND HOOK:
  // await fetch("/api/books", {
  //   method: "PUT",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(book),
  // });
  return book;
}
