import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocale, localizedPath } from "@/lib/locale";
import { affiliateShowcasePublicEnabled, getPublishedAffiliateBook } from "@/lib/affiliate";
import { affiliateOutboundUrl } from "@/lib/affiliate";
import { seoDescription, seoTitle } from "@/lib/seo-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const { slug } = await params;
  const book = await getPublishedAffiliateBook(slug);
  if (!book) return { title: "Amazon book" };
  const en = locale === "en";
  const title = seoTitle(en ? (book.title_en || book.title) : book.title);
  const description = seoDescription(
    en ? (book.description_en || book.description) : book.description,
    en
      ? "Explore this book, review its details, and discover whether it fits your reading interests."
      : "استكشف هذا الكتاب وراجع تفاصيله لتعرف مدى ملاءمته لاهتماماتك في القراءة."
  );
  return {
    title,
    description,
    alternates: { canonical: localizedPath("/amazon-books/" + book.slug, locale) },
    openGraph: { type: "book", title, description, url: localizedPath("/amazon-books/" + book.slug, locale) },
  };
}

export default async function AffiliateBookDetails({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const en = locale === "en";
  if (!affiliateShowcasePublicEnabled()) notFound();
  const { slug } = await params;
  const book = await getPublishedAffiliateBook(slug);
  if (!book) notFound();
  const title = en ? (book.title_en || book.title) : book.title;
  const description = en ? (book.description_en || book.description) : book.description;
  const outbound = affiliateOutboundUrl(book);
  const amazonHref = outbound ? "/go/amazon?url=" + encodeURIComponent(outbound) + "&bookSlug=" + encodeURIComponent(book.slug) + "&bookSource=affiliate" : null;
  const isMandySalads = book.slug === "mandy-s-gourmet-salads";
  return <main className="container section">
    <Link href={localizedPath("/books",locale)} className="text-sm text-[var(--muted)]">{en ? "← Back to books" : "← العودة إلى الكتب"}</Link>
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

    {isMandySalads ? (
      <section className="mt-12 max-w-3xl border-t border-[var(--border)] pt-8">
        <h2 className="text-2xl font-semibold">
          {en ? "Exploring Mandy's Gourmet Salads" : "استكشاف كتاب Mandy's Gourmet Salads"}
        </h2>
        <p className="mt-4 leading-8 text-[var(--muted)]">
          {en
            ? "A salad cookbook can be a useful source of inspiration for everyday meals, shared tables, and occasions when you want to bring fresh ingredients together. This listing introduces Mandy's Gourmet Salads and gives you a starting point for deciding whether the book matches the kind of cooking ideas you are looking for. Use the book description above as an introduction, then review the retailer's listing for the complete product information."
            : "يمكن أن يكون كتاب وصفات السلطات مصدرًا للأفكار للوجبات اليومية والموائد المشتركة والمناسبات التي ترغب فيها في جمع مكونات طازجة. تقدم هذه الصفحة كتاب Mandy's Gourmet Salads وتمنحك نقطة بداية لتحديد ما إذا كان يناسب نوع أفكار الطهي التي تبحث عنها. ابدأ بقراءة وصف الكتاب أعلاه، ثم راجع صفحة المتجر للاطلاع على معلومات المنتج الكاملة."}
        </p>

        <h3 className="mt-7 text-lg font-semibold">
          {en ? "What to check before choosing the book" : "ما الذي يستحسن مراجعته قبل اختيار الكتاب؟"}
        </h3>
        <ul className="mt-3 list-disc space-y-2 ps-6 leading-8 text-[var(--muted)]">
          <li>
            {en
              ? "Read the full description on the retailer's page to understand the book's stated scope and presentation."
              : "اقرأ الوصف الكامل في صفحة المتجر لفهم نطاق الكتاب وطريقة تقديمه كما يذكرها الناشر."}
          </li>
          <li>
            {en
              ? "Check the available edition or format and confirm that it suits your reading or kitchen reference preferences."
              : "تحقق من الطبعة أو الصيغة المتاحة وتأكد من أنها تناسب تفضيلاتك في القراءة أو الرجوع إلى الوصفات."}
          </li>
          <li>
            {en
              ? "Review the current price, seller, delivery options, and availability directly on Amazon, as these details can change."
              : "راجع السعر الحالي والبائع وخيارات التوصيل ومدى التوفر مباشرة على Amazon، لأن هذه التفاصيل قابلة للتغيير."}
          </li>
          <li>
            {en
              ? "Consider your own ingredients, dietary needs, and cooking preferences when deciding whether any cookbook is right for you."
              : "ضع في اعتبارك المكونات المتاحة لديك واحتياجاتك الغذائية وتفضيلاتك في الطهي عند تحديد مدى ملاءمة أي كتاب وصفات لك."}
          </li>
        </ul>

        <h3 className="mt-7 text-lg font-semibold">
          {en ? "About this listing" : "حول صفحة العرض"}
        </h3>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "Mohand Osman Showcase is an independent discovery page, not the seller of this book. The retailer is responsible for the final product details, current availability, pricing, payment, shipping, and returns. If you decide to explore the book further, use the View on Amazon link above and check the information shown there before purchasing."
            : "موقع Mohand Osman Showcase صفحة مستقلة للتعريف بالكتب، وليس بائع هذا الكتاب. يتولى المتجر مسؤولية تفاصيل المنتج النهائية ومدى التوفر والأسعار والدفع والشحن والإرجاع. إذا رغبت في معرفة المزيد عن الكتاب، استخدم رابط العرض على Amazon أعلاه وراجع المعلومات المعروضة هناك قبل الشراء."}
        </p>
      </section>
    ) : null}
  </main>;
}
