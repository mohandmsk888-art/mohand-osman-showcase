import type { MetadataRoute } from "next";
import { listPublishedProducts } from "@/lib/products";
import { affiliateProductsEnabled } from "@/lib/affiliate";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base="https://mohand-osman-showcase.vercel.app";
 const staticPaths=["","/tshirts","/books","/amazon-books",...(affiliateProductsEnabled()?["/amazon-products"]:[]),"/about","/contact","/newsletter","/legal/privacy","/legal/terms","/legal/amazon-disclaimer"];
 const staticEntries=staticPaths.map(path=>({url:base+path,changeFrequency:"monthly" as const,priority:path===""?1:.6}));
 const products=await listPublishedProducts();
 const productEntries=products.map(product=>({url:base+"/"+(product.product_type==="tshirt"?"tshirts":"books")+"/"+product.slug,changeFrequency:"weekly" as const,priority:.7}));
 return [...staticEntries,...productEntries];
}