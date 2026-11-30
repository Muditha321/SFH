import { BookPublisherApp } from "@/components/BookPublisherApp";
import { DEFAULT_BOOK } from "@/lib/default-book";

export default function HomePage() {
  return <BookPublisherApp initialBook={DEFAULT_BOOK} />;
}
