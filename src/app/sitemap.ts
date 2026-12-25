import type { MetadataRoute } from "next";
import { listPublishedProducts } from "@/lib/products";
import { affiliateProductsEnabled, affiliateShowcasePublicEnabled, listAffiliateProducts } from "@/lib/affiliate";
import { listBookCategories } from "@/lib/book-categories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://mohand-osman-showcase.vercel.app";
  const locales = ["en", "ar"] as const;
  const staticPaths = [
    "", "/tshirts", "/books",
    ...(affiliateShowcasePublicEnabled() && affiliateProductsEnabled() ? ["/amazon-products"] : []),
    "/about", "/contact", "/newsletter", "/legal/privacy", "/legal/terms", "/legal/amazon-disclaimer",
  ];
  const [products, categories, affiliateBooks] = await Promise.all([
    listPublishedProducts(), listBookCategories(), listAffiliateProducts("books"),
  ]);
  const localizedEntries = (path: string, priority: number) => locales.map((locale) => ({
    url: `${base}/${locale}${path}`,
    changeFrequency: "monthly" as const,
    priority,
    alternates: { languages: { en: `${base}/en${path}`, ar: `${base}/ar${path}` } },
  }));
  const staticEntries = staticPaths.flatMap((path) => localizedEntries(path, path === "" ? 1 : 0.6));
  const productEntries = products.flatMap((product) => localizedEntries(
    `/${product.product_type === "tshirt" ? "tshirts" : "books"}/${product.slug}`, 0.7,
  ));
  const affiliateBookEntries = affiliateBooks.flatMap((book) => localizedEntries(`/amazon-books/${book.slug}`, 0.65));
  const categoryEntries = categories.flatMap((category) => localizedEntries(`/books/category/${category.slug}`, 0.55));
  return [...staticEntries, ...productEntries, ...affiliateBookEntries, ...categoryEntries];
}