import Link from "next/link";
import { listPublishedProducts } from "@/lib/products";
import { getLocale } from "@/lib/locale";
import { TshirtCatalog } from "@/components/tshirt-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  return {
    title: en ? "TeeLoom T-shirts" : "تيشيرتات TeeLoom",
    description: en
      ? "Discover modern TeeLoom designs for men, women, and children."
      : "اكتشف تصاميم TeeLoom العصرية للرجال والنساء والأطفال.",
  };
}

export default async function Shirts() {
  const locale = await getLocale();
  const en = locale === "en";
  const products = await listPublishedProducts("teeloom");

  return (
    <main className="container section">
      <p className="kicker">TEELOOM / STREETWEAR</p>
      <h1 className="title mt-4">{en ? "Wear your style" : "ارتدِ أسلوبك"}</h1>
      <p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">
        {en
          ? "A modern apparel and design brand bringing together simplicity, boldness, and personal expression."
          : "علامة للتيشيرتات والتصاميم العصرية، تجمع بين البساطة والجرأة والتعبير الشخصي."}
      </p>
      {products.length ? (
        <TshirtCatalog products={products} locale={locale} />
      ) : (
        <div className="mt-10 rounded-2xl bg-[#202020] p-8 text-white">
          <h2 className="text-2xl font-bold text-[#f28b32]">{en ? "TeeLoom Collection" : "مجموعة TeeLoom"}</h2>
          <p className="mt-3 text-white/70">{en ? "Verified published designs will be displayed here." : "سيتم عرض التصاميم المنشورة والموثقة هنا."}</p>
          <p className="mt-4 text-sm">{en ? "No products have been published yet." : "لا توجد منتجات منشورة حاليًا."}</p>
        </div>
      )}
      <Link href="/" className="btn btn-outline mt-8">{en ? "Back to home" : "العودة للرئيسية"}</Link>
    </main>
  );
}
