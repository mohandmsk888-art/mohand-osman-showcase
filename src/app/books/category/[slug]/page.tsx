import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { getBookCategoryBySlug, listBooksForCategory } from "@/lib/book-categories";
import { affiliateOutboundUrl } from "@/lib/affiliate";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getBookCategoryBySlug(slug);
  if (!category) return { title: "Book category" };
  return {
    title: category.name_en + " Books",
    description: category.description_en || "Explore books in " + category.name_en + ".",
    alternates: { canonical: "/books/category/" + category.slug },
  };
}

export default async function BookCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const en = locale === "en";
  const { slug } = await params;
  const category = await getBookCategoryBySlug(slug);
  if (!category) notFound();
  const items = await listBooksForCategory(category.id);
  const ownBooks = items.filter(item => item.source === "own");
  const affiliateBooks = items.filter(item => item.source === "affiliate");
  return (
    <main className="container section">
      <p className="kicker">BOOKS / CATEGORY</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
        <Link href="/books">{en ? "My books" : "كتبي"}</Link>
        <span>/</span>
        <span>{category.parent_name_en || category.name_en}</span>
      </div>
      <h1 className="title mt-4">{category.name_en}</h1>
      {category.description_en ? <p className="mt-4 max-w-2xl leading-8 text-[var(--muted)]">{category.description_en}</p> : null}
      <section className="mt-10">
        <h2 className="text-2xl font-bold">{en ? "My Books" : "كتبي الخاصة"}</h2>
        {ownBooks.length ? <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {ownBooks.map(book => <article key={"own-" + book.slug} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
            <Link href={"/books/" + book.slug} className="block">
              <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] p-3">
                {book.image_url ? <img src={book.image_url} alt={book.title} className="h-full w-full object-contain" /> : <span className="text-3xl font-black text-[#1c3451]">MO</span>}
              </div>
              <div className="p-4"><h3 className="font-bold">{book.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{book.description}</p></div>
            </Link>
          </article>)}
        </div> : <p className="mt-4 text-sm text-[var(--muted)]">{en ? "No books in this category yet." : "لا توجد كتب في هذا التصنيف حاليًا."}</p>}
      </section>
      <section className="mt-12">
        <h2 className="text-2xl font-bold">{en ? "Amazon Recommendations" : "ترشيحات أمازون"}</h2>
        {affiliateBooks.length ? <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {affiliateBooks.map(book => {
            const outbound = affiliateOutboundUrl({ section: "books", affiliate_url: book.affiliate_url || null });
            if (!outbound) return null;
            return <article key={"affiliate-" + book.slug} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
              <a href={"/go/amazon?url=" + encodeURIComponent(outbound)} target="_blank" rel="nofollow sponsored noopener" className="block">
                <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] p-3">
                  {book.image_url ? <img src={book.image_url} alt={book.title} className="h-full w-full object-contain" /> : <span className="text-3xl font-black text-[#1c3451]">BOOK</span>}
                </div>
                <div className="p-4"><h3 className="font-bold">{book.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{book.description}</p><span className="mt-4 inline-block text-sm font-bold">{en ? "View on Amazon ↗" : "عرض على أمازون ↗"}</span></div>
              </a>
            </article>;
          })}
        </div> : <p className="mt-4 text-sm text-[var(--muted)]">{en ? "No recommended books in this category yet." : "لا توجد ترشيحات في هذا التصنيف حاليًا."}</p>}
      </section>
      <Link href="/books" className="btn btn-outline mt-10">{en ? "Back to books" : "العودة إلى الكتب"}</Link>
    </main>
  );
}
