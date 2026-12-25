import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, localizedPath } from "@/lib/locale";
import { getBookCategoryBySlug, listBooksForCategory } from "@/lib/book-categories";
import { seoDescription, seoTitle } from "@/lib/seo-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const { slug } = await params;
  const category = await getBookCategoryBySlug(slug);
  if (!category) return { title: "Book category" };
  const en = locale === "en";
  const categoryName = en ? category.name_en : (category.name_ar || category.name_en);
  const title = seoTitle(en ? category.name_en + " Books" : "كتب " + categoryName);
  const description = seoDescription(
    en ? (category.description_en || "") : "",
    en
      ? `Explore ${categoryName} books, browse selected titles, and discover new reading ideas in this category.`
      : `استكشف الكتب في تصنيف ${categoryName} وتعرّف على عناوين مختارة وأفكار جديدة للقراءة.`
  );
  return {
    title,
    description,
    alternates: { canonical: localizedPath("/books/category/" + category.slug, locale) },
    openGraph: { type: "website", title, description, url: localizedPath("/books/category/" + category.slug, locale) },
  };
}

export default async function BookCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const en = locale === "en";
  const { slug } = await params;
  const category = await getBookCategoryBySlug(slug);
  if (!category) notFound();
  const categoryName = en ? category.name_en : (category.name_ar || category.name_en);
  const items = (await listBooksForCategory(category.id)).filter(book => book.source === "own");
  return (
    <main className="container section">
      <p className="kicker">BOOKS / CATEGORY</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
        <Link href={localizedPath("/books",locale)}>{en ? "Books" : "الكتب"}</Link>
        <span>/</span>
        <span>{categoryName}</span>
      </div>
      <h1 className="title mt-4">{categoryName}</h1>
      {en && category.description_en ? <p className="mt-4 max-w-2xl leading-8 text-[var(--muted)]">{category.description_en}</p> : null}
      {items.length ? (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {items.map(book => {
            const href = localizedPath(book.source === "own" ? "/books/" + book.slug : "/amazon-books/" + book.slug,locale);
            return <article key={book.source + "-" + book.slug} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
              <Link href={href} className="block">
                <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] p-3">
                  {book.image_url ? <img src={book.image_url} alt={book.title} className="h-full w-full object-contain" /> : <span className="text-3xl font-black text-[#1c3451]">MO</span>}
                </div>
                <div className="p-4">
                  <span className="text-xs text-[var(--muted)]">{book.source === "own" ? (en ? "Mohand Osman" : "كتب Mohand Osman") : (en ? "Amazon selection" : "ترشيح من أمازون")}</span>
                  <h2 className="mt-2 font-bold">{book.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{book.description}</p>
                  <span className="mt-4 inline-block text-sm font-bold">{en ? "Explore book →" : "استكشف الكتاب ←"}</span>
                </div>
              </Link>
            </article>;
          })}
        </div>
      ) : <p className="mt-8 text-sm text-[var(--muted)]">{en ? "No books in this category yet." : "لا توجد كتب في هذا التصنيف حاليًا."}</p>}
      <Link href={localizedPath("/books",locale)} className="btn btn-outline mt-10">{en ? "Back to books" : "العودة إلى الكتب"}</Link>
    </main>
  );
}
