import type { MetadataRoute } from "next";
export default function sitemap():MetadataRoute.Sitemap{const base="https://mohand-osman-showcase.vercel.app";return ["","/tshirts","/books","/about","/contact","/newsletter","/legal/privacy","/legal/terms","/legal/amazon-disclaimer"].map(path=>({url:base+path,lastModified:new Date(),changeFrequency:"monthly" as const,priority:path===""?1:.6}))}
