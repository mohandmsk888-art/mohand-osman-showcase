import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminProduct } from "@/lib/products";
import { amazonProductUrl } from "@/lib/amazon";
import { getLocale } from "@/lib/locale";
import { TshirtMockup } from "@/components/tshirt-mockup";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return {
    title: (await getLocale()) === "en" ? "Product preview" : "معاينة المنتج",
    robots: { index: false, follow: false, noarchive: true },
  };
}

export default async function AdminProductPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const { slug } = await params;
  const product = await getAdminProduct(slug);
  if (!product) notFound();
  if (
    (product.product_type === "book" && product.brand_slug !== "mohand-osman") ||
    (product.product_type === "tshirt" && product.brand_slug !== "teeloom")
  ) notFound();

  const locale = await getLocale();
  const en = locale === "en";
  const isBook = product.product_type === "book";
  const title = en ? (product.title_en || product.title) : product.title;
  const description = en ? (product.short_description_en || product.short_description) : product.short_description;
  const amazonUrl = amazonProductUrl(product.amazon_url);

  return (
    <main className="container section">
      <div className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
        <p className="font-black">{en ? "Private product preview" : "معاينة خاصة للمنتج"}</p>
        <p className="mt-2 text-sm leading-7">
          {en
            ? "This preview is visible only to an authenticated administrator. The product remains a draft and is not published to visitors."
            : "هذه المعاينة متاحة للمسؤول بعد تسجيل الدخول فقط. سيظل المنتج مسودة ولن يظهر للزوار أو في صفحات الموقع العامة."}
        </p>
        <Link href="/admin" className="mt-3 inline-block text-sm font-bold underline">
          {en ? "← Back to product management" : "← العودة إلى إدارة المنتجات"}
        </Link>
      </div>

      <Link href="/admin" className="text-sm text-[var(--muted)]">
        {en ? "← Product management" : "← إدارة المنتجات"}
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        {isBook ? (
          <div className="overflow-hidden rounded-2xl bg-[#eee2ce]" style={{ aspectRatio: "2 / 3" }}>
            {product.image_urls[0] ? <img src={product.image_urls[0]} alt={title} className="h-full w-full object-contain" /> : <div className="flex h-full items-center justify-center text-6xl font-black text-[#1c3451]">MO</div>}
          </div>
        ) : (
          <TshirtMockup key={product.slug} designUrl={product.image_urls[0]} colors={product.tshirt_colors} locale={locale} audience={product.tshirt_audience} />
        )}

        <div>
          <p className="kicker">{isBook ? "MOHAND OSMAN / BOOK" : "TEELOOM / PRODUCT"}</p>
          <h1 className="title mt-4">{title}</h1>
          {description ? <p className={`mt-5 whitespace-pre-line text-[var(--muted)] ${en ? "leading-7" : "leading-[1.5]"}`}>{en ? description : description.replace(/\r\n?/g, "\n").replace(/\n{2,}/g, "\n")}</p> : null}
          {product.category ? <p className="mt-5 leading-8">{product.category}</p> : null}
          {amazonUrl ? (
            <a
              href={amazonUrl}
              target="_blank"
              rel="nofollow sponsored noopener"
              className={`btn mt-8 ${isBook ? "btn-dark" : "btn-orange"}`}
            >
              {en ? (isBook ? "Discover on Amazon ↗" : "View on Amazon ↗") : (isBook ? "اكتشف الكتاب على أمازون ↗" : "شاهد المنتج على أمازون ↗")}
            </a>
          ) : (
            <p className="mt-8 text-sm text-[var(--muted)]">
              {en ? "No Amazon link has been added yet." : "لم تتم إضافة رابط أمازون بعد."}
            </p>
          )}
          <p className="mt-4 text-xs text-[var(--muted)]">
            {en ? "Final price and availability are shown on Amazon." : "السعر والتوفر النهائيان حسب صفحة أمازون."}
          </p>
        </div>
      </div>
    </main>
  );
}
