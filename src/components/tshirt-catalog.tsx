"use client";

import ProductCard from "@/components/product-card";
import type { ShowcaseProduct, TshirtAudience } from "@/lib/products";

export function TshirtCatalog({ products, locale, audience = "men" }: { products: ShowcaseProduct[]; locale: "ar" | "en"; audience?: TshirtAudience }) {
  const en = locale === "en";
  const audienceProducts = products.filter((product) => product.tshirt_audience === audience || product.tshirt_audience === "everyone");
  const audienceLabel = audience === "women" ? (en ? "women's" : "النسائية") : audience === "children" ? (en ? "children's" : "الأطفال") : (en ? "men's" : "الرجالية");

  return audienceProducts.length ? (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {audienceProducts.map((product) => (
        <ProductCard key={product.slug} product={product} locale={locale} />
      ))}
    </div>
  ) : (
    <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-8 text-center">
      <h2 className="text-lg font-bold">{en ? `No ${audienceLabel} T-shirts yet` : `لا توجد تيشيرتات ${audienceLabel} حتى الآن`}</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
        {en ? "Designs for this collection will appear here after review and publication." : "ستظهر تصاميم هذه المجموعة هنا بعد مراجعتها ونشرها."}
      </p>
    </div>
  );
}
