"use client";

import ProductCard from "@/components/product-card";
import type { ShowcaseProduct } from "@/lib/products";

export function TshirtCatalog({ products, locale }: { products: ShowcaseProduct[]; locale: "ar" | "en" }) {
  const en = locale === "en";
  const mensProducts = products.filter((product) => product.tshirt_audience === "men");

  return mensProducts.length ? (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {mensProducts.map((product) => (
        <ProductCard key={product.slug} product={product} locale={locale} />
      ))}
    </div>
  ) : (
    <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-8 text-center">
      <h2 className="text-lg font-bold">{en ? "No men's T-shirts yet" : "لا توجد تيشيرتات رجالية حتى الآن"}</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
        {en ? "Men's designs will appear here after review and publication." : "ستظهر التصاميم الرجالية هنا بعد مراجعتها ونشرها."}
      </p>
    </div>
  );
}
