import Link from "next/link";
import { listPublishedProducts } from "@/lib/products";
import { getLocale } from "@/lib/locale";
import { TshirtCatalog } from "@/components/tshirt-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ audience?: string }> }) {
  const en = (await getLocale()) === "en";
  const params = await searchParams;
  const audience: "men" | "women" | "children" = params.audience === "women" || params.audience === "children" ? params.audience : "men";
  const labels = { men: en ? "Men" : "الرجال", women: en ? "Women" : "النساء", children: en ? "Children" : "الأطفال" };
  const title = en ? `TeeLoom ${labels[audience]}’s T-shirt Collection` : `مجموعة تيشيرتات TeeLoom - ${labels[audience]}`;
  const description = en
    ? `Discover TeeLoom T-shirt designs for ${labels[audience].toLowerCase()}, with product details and selected color options to explore.`
    : `اكتشف تصاميم تيشيرتات TeeLoom لفئة ${labels[audience]}.`;
  const canonical = audience === "men" ? "/tshirts" : `/tshirts?audience=${audience}`;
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
          ? `TeeLoom T-shirt designs made for ${labels[audience].toLowerCase()}, with only the colors selected for each product.`
          : `تصاميم تيشيرتات TeeLoom المخصصة لفئة ${labels[audience]}، مع عرض الألوان المحددة لكل منتج فقط.`}
      </p>
      <nav aria-label={en ? "T-shirt collections" : "مجموعات التيشيرتات"} className="mt-7 flex flex-wrap gap-2">
        {(["men", "women", "children"] as const).map((item) => (
          <Link
            key={item}
            href={item === "men" ? "/tshirts" : `/tshirts?audience=${item}`}
            aria-current={audience === item ? "page" : undefined}
            className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${audience === item ? "border-[#202020] bg-[#202020] text-white" : "border-[var(--line)] bg-white text-[var(--ink)]"}`}
          >
            {labels[item]}
          </Link>
        ))}
      </nav>
      <TshirtCatalog products={products} locale={locale} audience={audience} />
      <Link href="/" className="btn btn-outline mt-8">{en ? "Back to home" : "العودة للرئيسية"}</Link>
    </main>
  );
}