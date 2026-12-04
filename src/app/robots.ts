import type { MetadataRoute } from "next";
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:"*",allow:"/"},sitemap:"https://mohand-osman-showcase.vercel.app/sitemap.xml"}}
