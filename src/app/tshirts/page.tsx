import Link from "next/link";
import { listPublishedProducts } from "@/lib/products";
import { getLocale, localizedPath } from "@/lib/locale";
import { TshirtCatalog } from "@/components/tshirt-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ audience?: string }> }) {
  const params = await searchParams;
  const audience: "men" | "women" | "children" = params.audience === "women" || params.audience === "children" ? params.audience : "men";
  const locale = await getLocale();
  const en = locale === "en";
  const labels = en
    ? { men: "Men", women: "Women", children: "Children" }
    : { men: "الرجال", women: "النساء", children: "الأطفال" };
  const title = en
    ? `TeeLoom ${labels[audience]}’s T-shirt Collection`
    : `مجموعة تيشيرتات TeeLoom ${labels[audience]}`;
  const description = en
    ? `Explore TeeLoom T-shirt designs for ${labels[audience].toLowerCase()}. Browse individual designs, review their product details, and see the selected color options for each item.`
    : `اكتشف تصاميم تيشيرتات TeeLoom لفئة ${labels[audience]}، وراجع تفاصيل كل تصميم وخيارات الألوان المحددة له.`;
  const canonical = localizedPath(audience === "men" ? "/tshirts" : `/tshirts?audience=${audience}`, locale);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", title, description, url: canonical }
  };
}

export default async function Shirts({ searchParams }: { searchParams: Promise<{ audience?: string }> }) {
  const locale = await getLocale();
  const en = locale === "en";
  const params = await searchParams;
  const requested = params.audience;
  const audience: "men" | "women" | "children" = requested === "women" || requested === "children" ? requested : "men";
  const labels = {
    men: en ? "Men" : "الرجال",
    women: en ? "Women" : "النساء",
    children: en ? "Children" : "الأطفال",
  };
  const products = await listPublishedProducts("teeloom");

  return (
    <main className="container section">
      <p className="kicker">TEELOOM / {audience.toUpperCase()}</p>
      <h1 className="title mt-4">{en ? `${labels[audience]}’s collection` : `مجموعة ${labels[audience]}`}</h1>
      <p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">
        {en
          ? `Explore TeeLoom T-shirt designs for ${labels[audience].toLowerCase()}. Each product page presents the available design information and only the color options selected for that item.`
          : `اكتشف تصاميم تيشيرتات TeeLoom لفئة ${labels[audience]}، حيث تعرض صفحة كل منتج معلومات التصميم وخيارات الألوان المحددة له فقط.`}
      </p>
      <nav aria-label={en ? "T-shirt collections" : "مجموعات التيشيرتات"} className="mt-7 flex flex-wrap gap-2">
        {(["men", "women", "children"] as const).map((item) => (
          <Link
            key={item}
            href={localizedPath(item === "men" ? "/tshirts" : `/tshirts?audience=${item}`,locale)}
            aria-current={audience === item ? "page" : undefined}
            className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${audience === item ? "border-[#202020] bg-[#202020] text-white" : "border-[var(--line)] bg-white text-[var(--ink)]"}`}
          >
            {labels[item]}
          </Link>
        ))}
      </nav>
      <TshirtCatalog products={products} locale={locale} audience={audience} />

      <section className="mt-12 max-w-3xl border-t border-[var(--line)] pt-8">
        <h2 className="text-xl font-bold">{en ? "Explore the TeeLoom collections" : "اكتشف مجموعات TeeLoom"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "The TeeLoom collection is organized to make browsing easier. Choose the men’s, women’s, or children’s section to narrow the designs shown, then open an item to review its own presentation and selected options."
            : "تنظم مجموعات TeeLoom التصفح بصورة أسهل. اختر قسم الرجال أو النساء أو الأطفال لتحديد التصميمات المعروضة، ثم افتح المنتج لمراجعة تفاصيله وخياراته المحددة."}
        </p>
        <h2 className="mt-7 text-lg font-bold">{en ? "Product details and ordering" : "تفاصيل المنتجات والطلب"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "This website is a product showcase rather than a checkout store. Product pages help visitors explore a design and its listed options; when an external retailer link is provided, final pricing, size availability, shipping, and ordering information should be checked on that retailer’s page."
            : "هذا الموقع منصة لعرض المنتجات وليس متجرًا لإتمام الشراء. تساعد صفحات المنتجات الزائر على استكشاف التصميم وخياراته؛ وعند توفر رابط لمتجر خارجي، تتم مراجعة السعر النهائي والمقاسات المتاحة والشحن والطلب لدى المتجر نفسه."}
        </p>
      </section>
      <Link href={localizedPath("/", locale)} className="btn btn-outline mt-8">{en ? "Back to home" : "العودة للرئيسية"}</Link>
    </main>
  );
}