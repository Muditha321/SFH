export type PdfSourceType = "sample" | "local-file" | "remote-url";

export type ZoomOption = "fit-width" | "75" | "100" | "125" | "150" | "200";

export interface BookMetadata {
  title: string;
  subtitle: string;
  author: string;
  publicationDate: string;
  synopsis: string;
  pageCount: number;
  edition: string;
  language: string;
  coverUrl: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfFileSizeBytes?: number;
  pdfSourceType: PdfSourceType;
}

export interface PublishBookPayload {
  metadata: Omit<BookMetadata, "pdfUrl" | "pdfFileName" | "pdfFileSizeBytes" | "pdfSourceType">;
  pdfFile: File | null;
  remotePdfUrl?: string;
}
