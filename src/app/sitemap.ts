import type { MetadataRoute } from "next";
import { listPublishedProducts } from "@/lib/products";
import { listAffiliateProducts } from "@/lib/affiliate";
import { affiliateProductsEnabled } from "@/lib/affiliate";
import { listBookCategories } from "@/lib/book-categories";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://mohand-osman-showcase.vercel.app";
 const staticPaths=["","/tshirts","/books","/amazon-books",...(affiliateProductsEnabled()?["/amazon-products"]:[]),"/about","/contact","/newsletter","/legal/privacy","/legal/terms","/legal/amazon-disclaimer"];
 const staticEntries=staticPaths.map(path=>({url:base+path,changeFrequency:"monthly" as const,priority:path===""?1:.6}));
 const [products,categories,affiliateBooks]=await Promise.all([
  listPublishedProducts(),
  listBookCategories(),
  listAffiliateProducts("books"),
 ]);
 const productEntries=products.map(product=>({url:base+"/"+(product.product_type==="tshirt"?"tshirts":"books")+"/"+product.slug,changeFrequency:"weekly" as const,priority:.7}));
 const affiliateBookEntries=affiliateBooks.map(book=>({url:base+"/amazon-books/"+book.slug,changeFrequency:"weekly" as const,priority:.65}));
 const categoryEntries=categories.map(category=>({url:base+"/books/category/"+category.slug,changeFrequency:"weekly" as const,priority:.55}));
 return [...staticEntries,...productEntries,...affiliateBookEntries,...categoryEntries];
}