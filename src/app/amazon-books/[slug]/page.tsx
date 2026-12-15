import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocale } from "@/lib/locale";
import { getPublishedAffiliateBook } from "@/lib/affiliate";
import { affiliateOutboundUrl } from "@/lib/affiliate";
import { seoDescription, seoTitle } from "@/lib/seo-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = await getPublishedAffiliateBook(slug);
  if (!book) return { title: "Amazon book" };
  const title = seoTitle(book.title_en || book.title);
  const description = seoDescription(
    book.description_en || book.description,
    "Explore this book, review its details, and discover whether it fits your reading interests."
  );
  return {
    title,
    description,
    alternates: { canonical: "/amazon-books/" + book.slug },
    openGraph: { type: "book", title, description, url: "/amazon-books/" + book.slug },
  };
}

export default async function AffiliateBookDetails({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const en = locale === "en";
  const { slug } = await params;
  const book = await getPublishedAffiliateBook(slug);
  if (!book) notFound();
  const title = en ? (book.title_en || book.title) : book.title;
  const description = en ? (book.description_en || book.description) : book.description;
  const outbound = affiliateOutboundUrl(book);
  const amazonHref = outbound ? "/go/amazon?url=" + encodeURIComponent(outbound) + "&bookSlug=" + encodeURIComponent(book.slug) + "&bookSource=affiliate" : null;
  return <main className="container section">
    <Link href="/books" className="text-sm text-[var(--muted)]">{en ? "← Back to books" : "← العودة إلى الكتب"}</Link>
    <div className="mt-8 grid gap-10 md:grid-cols-2">
      <div className="flex aspect-[2/3] items-center justify-center overflow-hidden rounded-2xl bg-[#eee2ce] p-3">
        {book.image_url ? <img src={book.image_url} alt={title} className="h-full w-full object-contain" /> : <span className="text-6xl font-black text-[#1c3451]">BOOK</span>}
      </div>
      <div>
        <p className="kicker">AMAZON / BOOK</p>
        <h1 className="title mt-4">{title}</h1>
        {book.author ? <p className="mt-3 text-sm text-[var(--muted)]">{en ? "By " : "المؤلف: "}{book.author}</p> : null}
        {book.category ? <p className="mt-2 text-sm text-[var(--muted)]">{en ? "Category: " : "التصنيف: "}{book.category}</p> : null}
        <p className="mt-5 leading-8 text-[var(--muted)]">{description}</p>
        {amazonHref ? <a href={amazonHref} target="_blank" rel="nofollow sponsored noopener" className="btn btn-dark mt-8">{en ? "View on Amazon ↗" : "عرض الكتاب على أمازون ↗"}</a> : null}
        <p className="mt-4 text-xs text-[var(--muted)]">{en ? "As an Amazon Associate I earn from qualifying purchases." : "بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p>
      </div>
    </div>
  </main>;
}
