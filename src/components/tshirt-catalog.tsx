"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/product-card";
import type { ShowcaseProduct, TshirtAudience } from "@/lib/products";

type Category = "all" | "men" | "women" | "children" | "unisex";

export function TshirtCatalog({ products, locale }: { products: ShowcaseProduct[]; locale: "ar" | "en" }) {
  const en = locale === "en";
  const [category, setCategory] = useState<Category>("all");
  const categories: { id: Category; ar: string; en: string }[] = [
    { id: "all", ar: "الكل", en: "All" },
    { id: "men", ar: "رجالي", en: "Men" },
    { id: "women", ar: "نسائي", en: "Women" },
    { id: "children", ar: "أطفال", en: "Kids" },
    { id: "unisex", ar: "للجنسين", en: "Unisex" },
  ];
  const visibleProducts = useMemo(() => products.filter((product) => {
    if (category === "all") return true;
    const audience = product.tshirt_audience as TshirtAudience;
    return category === "unisex" ? audience === "everyone" : audience === category;
  }), [products, category]);

  return (
    <>
      <div className="mt-9 flex flex-wrap gap-3" role="group" aria-label={en ? "Filter T-shirts by audience" : "تصنيف التيشيرتات حسب الفئة"}>
        {categories.map((item) => {
          const active = category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              aria-pressed={active}
              className={`rounded-full border px-6 py-3 text-sm font-bold transition ${active ? "border-[#202020] bg-[#202020] text-white shadow-sm" : "border-[var(--line)] bg-white text-[var(--ink)] hover:border-[#202020]"}`}
            >
              {en ? item.en : item.ar}
            </button>
          );
        })}
      </div>
      {visibleProducts.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => <ProductCard key={product.slug} product={product} locale={locale} previewAudience={category === "all" || category === "unisex" ? undefined : category} />)}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-8 text-center">
          <h2 className="text-lg font-bold">{en ? "No T-shirts in this category yet" : "لا توجد تيشيرتات في هذا التصنيف حاليًا"}</h2>
          <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{en ? "New designs will appear here as soon as they are published." : "ستظهر التصاميم الجديدة هنا فور نشرها من لوحة الإدارة."}</p>
        </div>
      )}
    </>
  );
}
