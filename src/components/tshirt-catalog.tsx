"use client";

import ProductCard from "@/components/product-card";
import type { ShowcaseProduct } from "@/lib/products";

export function TshirtCatalog({ products, locale }: { products: ShowcaseProduct[]; locale: "ar" | "en" }) {
  const men'sProducts = products.filter((product) => product.tshirt_audience === "men");

  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {men'sProducts.map((product) => (
        <ProductCard key={product.slug} product={product} locale={locale} />
      ))}
    </div>
  );
}
