import { Pool } from "pg";
import { verifiedAmazonUrl, type ProductSeoMetadata } from "@/lib/products";

export type AffiliateSection = "books" | "products";
export type AffiliateMarketplace = "amazon.com" | "amazon.co.uk" | "amazon.eg" | "amazon.sa" | "amazon.ae";
export type AffiliateProduct = {
  id: string; slug: string; section: AffiliateSection; marketplace: AffiliateMarketplace;
  asin: string | null; author: string; title: string; title_en: string | null; description: string;
  description_en: string; image_url: string | null; amazon_url: string; affiliate_url: string | null;
  category: string; subcategory: string; status: "draft" | "published"; featured: boolean; seo_metadata: ProductSeoMetadata | null;
};
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
  return pool;
}
const columns = "id,slug,section,marketplace,asin,author,title,title_en,description,description_en,image_url,amazon_url,affiliate_url,category,subcategory,status,featured,seo_metadata";
export function parseAmazonProductUrl(value: string): { url: string; asin: string | null; marketplace: AffiliateMarketplace } | null {
  const url = verifiedAmazonUrl(value);
  if (!url) return null;
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const supported = (["amazon.com","amazon.co.uk","amazon.eg","amazon.sa","amazon.ae"] as const);
  const marketplace = supported.find(item => host === item || host.endsWith("." + item));
  if (!marketplace) return null;
  const asin = parsed.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i)?.[1]
    || parsed.searchParams.get("asin") || null;
  return { url, asin: asin && /^[A-Z0-9]{10}$/i.test(asin) ? asin.toUpperCase() : null, marketplace };
}
export function verifiedAffiliateUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const isAmazon = ["amazon.com","amazon.co.uk","amazon.eg","amazon.sa","amazon.ae"].some(domain => host === domain || host.endsWith("." + domain));
    return isAmazon || host === "amzn.to" ? url.toString() : null;
  } catch { return null; }
}
export function affiliateProductsEnabled() {
  return process.env.AMAZON_PRODUCTS_ASSOCIATES_ENABLED === "true"
    && Boolean(process.env.AMAZON_PRODUCTS_ASSOCIATES_TAG?.trim());
}
function tagFor(section: AffiliateSection) {
  return section === "books" ? (process.env.AMAZON_ASSOCIATES_TAG?.trim() || "mohandosmanst-20") : process.env.AMAZON_PRODUCTS_ASSOCIATES_TAG?.trim();
}
export function affiliateOutboundUrl(product: Pick<AffiliateProduct, "section" | "amazon_url" | "affiliate_url">): string | null {
  if (product.section === "products" && !affiliateProductsEnabled()) return null;
  const explicitAffiliateUrl = verifiedAffiliateUrl(product.affiliate_url);
  if (explicitAffiliateUrl) return explicitAffiliateUrl;
  const verified = verifiedAmazonUrl(product.amazon_url);
  if (!verified) return null;
  if (product.section === "products" && !affiliateProductsEnabled()) return null;
  const tag = tagFor(product.section);
  if (!tag || !/^[A-Za-z0-9-]+$/.test(tag)) return null;
  const url = new URL(verified);
  url.searchParams.set("tag", tag);
  return url.toString();
}
export async function listAffiliateProducts(section: AffiliateSection, publicOnly = true): Promise<AffiliateProduct[]> {
  const db = getPool(); if (!db) return [];
  if (section === "products" && publicOnly && !affiliateProductsEnabled()) return [];
  const result = await db.query(
    `SELECT ${columns} FROM public.affiliate_products WHERE section=$1 ${publicOnly ? "AND status='published'" : ""} ORDER BY featured DESC,created_at DESC LIMIT 120`,
    [section]
  );
  return result.rows as AffiliateProduct[];
}
export async function createAffiliateProduct(input: {
  slug: string; section: AffiliateSection; author: string; title: string; titleEn: string; description: string;
  descriptionEn: string; amazonUrl: string; affiliateUrl: string; imageUrl: string; category: string; subcategory: string; seoMetadata?: ProductSeoMetadata | null;
}) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const source = parseAmazonProductUrl(input.amazonUrl);
  const affiliate = verifiedAffiliateUrl(input.affiliateUrl || null);
  if (!source || (input.affiliateUrl && !affiliate)) throw new Error("Invalid Amazon URL");
  await db.query(
    `INSERT INTO public.affiliate_products (slug,section,marketplace,asin,author,title,title_en,description,description_en,amazon_url,affiliate_url,image_url,category,subcategory,status,seo_metadata)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'draft',$15::jsonb)`,
    [input.slug,input.section,source.marketplace,source.asin,input.author,input.title || input.titleEn,input.titleEn || null,input.description,input.descriptionEn,source.url,affiliate || null,input.imageUrl || null,input.category,input.subcategory,input.seoMetadata ? JSON.stringify(input.seoMetadata) : null]
  );
}
export async function updateAffiliateProduct(input: {
  id: string; slug: string; section: AffiliateSection; author: string; title: string; titleEn: string; description: string;
  descriptionEn: string; amazonUrl: string; affiliateUrl: string; imageUrl: string; category: string; subcategory: string; seoMetadata?: ProductSeoMetadata | null;
}) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const source = parseAmazonProductUrl(input.amazonUrl);
  const affiliate = verifiedAffiliateUrl(input.affiliateUrl || null);
  if (!source || (input.affiliateUrl && !affiliate)) throw new Error("Invalid Amazon URL");
  const result = await db.query(
    `UPDATE public.affiliate_products SET slug=$1,section=$2,marketplace=$3,asin=$4,author=$5,title=$6,title_en=$7,description=$8,description_en=$9,amazon_url=$10,affiliate_url=$11,image_url=$12,category=$13,subcategory=$14,seo_metadata=$15::jsonb,updated_at=now() WHERE id=$16 RETURNING id`,
    [input.slug,input.section,source.marketplace,source.asin,input.author,input.title || input.titleEn,input.titleEn || null,input.description,input.descriptionEn,source.url,affiliate || null,input.imageUrl || null,input.category,input.subcategory,input.seoMetadata ? JSON.stringify(input.seoMetadata) : null,input.id]
  );
  if (!result.rowCount) throw new Error("Affiliate product not found");
}
export async function setAffiliateProductStatus(id: string, status: "draft" | "published") {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const result = await db.query(`SELECT section,amazon_url,affiliate_url FROM public.affiliate_products WHERE id=$1 LIMIT 1`, [id]);
  const product = result.rows[0] as { section: AffiliateSection; amazon_url: string; affiliate_url: string | null } | undefined;
  if (!product) throw new Error("Affiliate product not found");
  if (status === "published") {
    if (!parseAmazonProductUrl(product.amazon_url)) throw new Error("A valid Amazon source URL is required");
    if (!verifiedAffiliateUrl(product.affiliate_url)) throw new Error("A valid Amazon affiliate URL is required before publishing");
    if (product.section === "books" && !tagFor("books")) throw new Error("Configure AMAZON_ASSOCIATES_TAG before publishing affiliate books");
    if (product.section === "products" && !affiliateProductsEnabled()) throw new Error("Amazon Products publishing is locked until the Associates program is approved and configured");
  }
  await db.query("UPDATE public.affiliate_products SET status=$1,updated_at=now() WHERE id=$2", [status,id]);
}
export async function deleteAffiliateProduct(id: string) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const result = await db.query("DELETE FROM public.affiliate_products WHERE id=$1 RETURNING id", [id]);
  if (!result.rowCount) throw new Error("Affiliate product not found");
}
