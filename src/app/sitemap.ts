import type { MetadataRoute } from "next";
import { listPublishedProducts } from "@/lib/products";
import { listAffiliateProducts, affiliateProductsEnabled } from "@/lib/affiliate";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://mohand-osman-showcase.vercel.app";
 const staticPaths=["","/tshirts","/books","/amazon-books",...(affiliateProductsEnabled()?["/amazon-products"]:[]),"/about","/contact","/newsletter","/legal/privacy","/legal/terms","/legal/amazon-disclaimer"];
 const staticEntries=staticPaths.map(path=>({url:base+path,changeFrequency:"monthly" as const,priority:path===""?1:.6}));
 const [products,affiliateBooks,affiliateProducts]=await Promise.all([listPublishedProducts(),listAffiliateProducts("books"),listAffiliateProducts("products")]);
 const productEntries=products.map(product=>({url:base+"/"+(product.product_type==="tshirt"?"tshirts":"books")+"/"+product.slug,changeFrequency:"weekly" as const,priority:.7}));
 const affiliateEntries=[...affiliateBooks,...affiliateProducts].map(product=>({url:base+(product.section==="books"?"/amazon-books":"/amazon-products"),changeFrequency:"weekly" as const,priority:.65}));
 return [...staticEntries,...productEntries,...affiliateEntries];
}