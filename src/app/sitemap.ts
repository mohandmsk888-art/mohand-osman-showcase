import type { MetadataRoute } from "next";
import { listPublishedProducts } from "@/lib/products";
import { affiliateProductsEnabled } from "@/lib/affiliate";
import { listBookCategories } from "@/lib/book-categories";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://mohand-osman-showcase.vercel.app";
 const staticPaths=["","/tshirts","/books","/amazon-books",...(affiliateProductsEnabled()?["/amazon-products"]:[]),"/about","/contact","/newsletter","/legal/privacy","/legal/terms","/legal/amazon-disclaimer"];
 const staticEntries=staticPaths.map(path=>({url:base+path,changeFrequency:"monthly" as const,priority:path===""?1:.6}));
 const [products,categories]=await Promise.all([listPublishedProducts(),listBookCategories()]);
 const productEntries=products.map(product=>({url:base+"/"+(product.product_type==="tshirt"?"tshirts":"books")+"/"+product.slug,changeFrequency:"weekly" as const,priority:.7}));
 const categoryEntries=categories.map(category=>({url:base+"/books/category/"+category.slug,changeFrequency:"weekly" as const,priority:.55}));
 return [...staticEntries,...productEntries,...categoryEntries];
}