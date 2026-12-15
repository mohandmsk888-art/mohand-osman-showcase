import Link from "next/link";
import ProductCard from "@/components/product-card";
import { AffiliateProductCard } from "@/components/affiliate-product-card";
import { listPublishedProducts } from "@/lib/products";
import { listAffiliateProducts } from "@/lib/affiliate";
import { getLocale } from "@/lib/locale";
import { listBookCategories } from "@/lib/book-categories";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  const title = en ? "Mohand Osman Books" : "كتب Mohand Osman";
  const description = en
    ? "Explore books and works by Mohand Osman and selected Amazon books."
    : "تعرّف على كتب Mohand Osman والكتب المختارة من أمازون.";

  return {
    title,
    description,
    alternates: { canonical: "/books" },
    openGraph: { type: "website", title, description, url: "/books" },
  };
}

export default async function Books() {
  const locale = await getLocale();
  const en = locale === "en";
  const [products, affiliateBooks, categories] = await Promise.all([
    listPublishedProducts("mohand-osman"),
    listAffiliateProducts("books"),
    listBookCategories(),
  ]);
  const total = products.length + affiliateBooks.length;

  return (
    <main className="container section">
      <p className="kicker">MOHAND OSMAN / BOOKS</p>
      <h1 className="title mt-4">
        {en ? "Books and ideas from my journey" : "كتب وأفكار من رحلتي"}
      </h1>
      <p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">
        {en
          ? "Discover my published work alongside selected books from Amazon. Browse by a broad topic to see every related book in one place."
          : "اكتشف كتبي المنشورة إلى جانب الكتب المختارة من أمازون. اختر موضوعاً عاماً لتجد جميع الكتب المرتبطة به في مكان واحد."}
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-bold">
          {en ? "Browse all books by category" : "تصفح جميع الكتب حسب التصنيف"}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={"/books/category/" + category.slug}
              className="rounded-full border border-[var(--line)] px-3 py-2 text-sm hover:bg-[var(--surface)]"
            >
              {category.name_en}
            </Link>
          ))}
        </div>
      </section>

      {total > 0 ? (
        <div className="mt-10">
          {products.length > 0 && (
            <section aria-labelledby="my-books-heading">
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 id="my-books-heading" className="text-2xl font-black">
                  {en ? "My Books" : "كتبي"}
                </h2>
                <span className="text-sm text-[var(--muted)]">
                  {products.length} {en ? "books" : "كتاباً"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
                {products.map((product) => (
                  <ProductCard
                    key={"own-" + product.slug}
                    product={product}
                    locale={locale}
                  />
                ))}
              </div>
            </section>
          )}

          {affiliateBooks.length > 0 && (
            <section
              aria-labelledby="amazon-books-heading"
              className={products.length > 0 ? "mt-12 border-t border-[var(--line)] pt-10" : ""}
            >
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 id="amazon-books-heading" className="text-2xl font-black">
                  {en ? "Selected Books from Amazon" : "كتب مختارة من أمازون"}
                </h2>
                <span className="text-sm text-[var(--muted)]">
                  {affiliateBooks.length} {en ? "books" : "كتاباً"}
                </span>
              </div>
              <p className="mb-5 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                {en
                  ? "A curated selection of books you may enjoy. Some links may be affiliate links."
                  : "مجموعة مختارة من الكتب التي قد تنال إعجابك. بعض الروابط قد تكون روابط تسويقية بالعمولة."}
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
                {affiliateBooks.map((product) => (
                  <AffiliateProductCard
                    key={"affiliate-" + product.id}
                    product={product}
                    locale={locale}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl bg-[#eee2ce] p-8 text-[#1c3451]">
          <h2 className="text-2xl font-bold">
            {en ? "Mohand Osman Library" : "مكتبة Mohand Osman"}
          </h2>
          <p className="mt-3">
            {en
              ? "Books will appear after their details, covers, and verified Amazon links are added."
              : "ستظهر الكتب بعد إدخال بياناتها وأغلفتها وروابط أمازون الصحيحة."}
          </p>
          <p className="mt-4 text-sm">
            {en ? "No books have been published yet." : "لا توجد كتب منشورة حالياً."}
          </p>
        </div>
      )}

      <Link href="/" className="btn btn-outline mt-8">
        {en ? "Back to home" : "العودة للرئيسية"}
      </Link>
    </main>
  );
}
