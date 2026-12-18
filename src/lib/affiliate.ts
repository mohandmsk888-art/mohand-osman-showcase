import { Pool } from "pg";
import { verifiedAmazonUrl, type ProductSeoMetadata } from "@/lib/products";
import { isAmazonProductCategory, isAmazonProductSubcategory } from "@/lib/amazon-product-categories";

export type AffiliateSection = "books" | "products";
export type AffiliateMarketplace = "amazon.com" | "amazon.co.uk" | "amazon.eg" | "amazon.sa" | "amazon.ae";
export type AffiliateProduct = {
  id: string; slug: string; section: AffiliateSection; marketplace: AffiliateMarketplace;
  asin: string | null; author: string; title: string; title_en: string | null; description: string;
  description_en: string; image_url: string | null; amazon_url: string | null; affiliate_url: string | null;
  category: string; subcategory: string; amazon_rating: number | null; amazon_review_count: number | null; amazon_monthly_bought: number | null; amazon_data_checked_at: string | Date | null; status: "draft" | "published"; featured: boolean; seo_metadata: ProductSeoMetadata | null;
};
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
  return pool;
}
const columns = `p.id,p.slug,p.section,p.marketplace,p.asin,p.author,p.title,p.title_en,p.description,p.description_en,p.image_url,p.amazon_url,p.affiliate_url,
  CASE WHEN p.section='books' THEN COALESCE(
    (SELECT COALESCE(parent.name_en,c.name_en) FROM public.affiliate_book_categories link
       JOIN public.book_categories c ON c.id=link.category_id
       LEFT JOIN public.book_categories parent ON parent.id=c.parent_id
      WHERE link.affiliate_product_id=p.id
      ORDER BY CASE WHEN c.parent_id IS NULL THEN 0 ELSE 1 END,c.sort_order,c.name_en LIMIT 1),
    NULLIF(p.category,'')
  ) ELSE p.category END AS category,
  p.subcategory,p.amazon_rating,p.amazon_review_count,p.amazon_monthly_bought,p.amazon_data_checked_at,p.status,p.featured,p.seo_metadata,p.created_at`;
const legacyColumns = `p.id,p.slug,p.section,p.marketplace,p.asin,p.author,p.title,p.title_en,p.description,p.description_en,p.image_url,p.amazon_url,p.affiliate_url,
  CASE WHEN p.section='books' THEN COALESCE(
    (SELECT COALESCE(parent.name_en,c.name_en) FROM public.affiliate_book_categories link
       JOIN public.book_categories c ON c.id=link.category_id
       LEFT JOIN public.book_categories parent ON parent.id=c.parent_id
      WHERE link.affiliate_product_id=p.id
      ORDER BY CASE WHEN c.parent_id IS NULL THEN 0 ELSE 1 END,c.sort_order,c.name_en LIMIT 1),
    NULLIF(p.category,'')
  ) ELSE p.category END AS category,
  p.subcategory,NULL::numeric AS amazon_rating,NULL::integer AS amazon_review_count,NULL::integer AS amazon_monthly_bought,NULL::date AS amazon_data_checked_at,p.status,p.featured,p.seo_metadata,p.created_at`;

export function parseAmazonProductUrl(value: string): { url: string; asin: string | null; marketplace: AffiliateMarketplace } | null {
  const url = verifiedAmazonUrl(value);
  if (!url) return null;
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const supported = (["amazon.com","amazon.co.uk","amazon.eg","amazon.sa","amazon.ae"] as const);
  const marketplace = supported.find(item => host === item || host.endsWith("." + item));
  if (!marketplace) return null;
  // Amazon affiliate links can land on desktop, mobile, or legacy product paths.
  const asin = parsed.pathname.match(/\/(?:dp|gp\/(?:product|aw\/d)|product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[/?]|$)/i)?.[1]
    || parsed.pathname.match(/\/ASIN\/([A-Z0-9]{10})(?:[/?]|$)/i)?.[1]
    || parsed.searchParams.get("asin")
    || parsed.searchParams.get("ASIN")
    || null;
  return { url, asin: asin && /^[A-Z0-9]{10}$/i.test(asin) ? asin.toUpperCase() : null, marketplace };
}
/**
 * Resolve product identity from the final URL or Amazon's canonical product URL.
 * Short affiliate links may land on mobile/legacy paths or expose a canonical URL.
 */
export function parseAmazonProductPage(finalUrl: string, html: string) {
  const direct = parseAmazonProductUrl(finalUrl);
  if (direct?.asin) return direct;
  const candidates: string[] = [];
  for (const match of html.matchAll(/<link\b[^>]*rel=["'][^"']*canonical[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>/gi)) candidates.push(match[1]);
  for (const match of html.matchAll(/<meta\b[^>]*(?:property|name)=["'](?:og:url|twitter:url)["'][^>]*content=["']([^"']+)["'][^>]*>/gi)) candidates.push(match[1]);
  for (const candidate of candidates) {
    try {
      const parsed = parseAmazonProductUrl(new URL(candidate, finalUrl).toString());
      if (parsed?.asin) return parsed;
    } catch { /* Ignore malformed metadata URLs. */ }
  }
  const amazonBase = parseAmazonProductUrl(finalUrl);
  const asinValues = [...html.matchAll(/\bdata-asin=["']([A-Z0-9]{10})["']/gi)].map(match => match[1].toUpperCase());
  const uniqueAsins = [...new Set(asinValues)];
  if (amazonBase && uniqueAsins.length === 1) {
    return parseAmazonProductUrl(new URL(`/dp/${uniqueAsins[0]}`, amazonBase.url).toString());
  }
  return direct;
}

export function verifiedAffiliateUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const isAmazon = host === "link.amazon" || ["amazon.com","amazon.co.uk","amazon.eg","amazon.sa","amazon.ae"].some(domain => host === domain || host.endsWith("." + domain));
    return isAmazon || host === "amzn.to" ? url.toString() : null;
  } catch { return null; }
}
export function affiliateProductsEnabled() {
  return process.env.AMAZON_PRODUCTS_ASSOCIATES_ENABLED === "true"
    && Boolean(process.env.AMAZON_PRODUCTS_ASSOCIATES_TAG?.trim());
}
export function affiliateOutboundUrl(product: Pick<AffiliateProduct, "section" | "affiliate_url">): string | null {
  if (product.section === "products" && !affiliateProductsEnabled()) return null;
  return verifiedAffiliateUrl(product.affiliate_url);
}
export async function listAffiliateProducts(section: AffiliateSection, publicOnly = true, category?: string | null): Promise<AffiliateProduct[]> {
  const db = getPool(); if (!db) return [];
  if (section === "products" && publicOnly && !affiliateProductsEnabled()) return [];
  const rankedProducts = section === "products" && publicOnly;
  const primarySql = rankedProducts
    ? `SELECT * FROM (SELECT ${columns},ROW_NUMBER() OVER (PARTITION BY lower(NULLIF(BTRIM(p.category),'')) ORDER BY p.featured DESC,p.amazon_rating DESC NULLS LAST,p.amazon_monthly_bought DESC NULLS LAST,p.amazon_review_count DESC NULLS LAST,p.created_at DESC) AS category_rank FROM public.affiliate_products p WHERE p.section=$1 AND p.status='published' AND ($2::text IS NULL OR p.category=$2)) ranked WHERE category_rank<=5 ORDER BY category,featured DESC,amazon_rating DESC NULLS LAST,amazon_monthly_bought DESC NULLS LAST,created_at DESC LIMIT 120`
    : `SELECT ${columns} FROM public.affiliate_products p WHERE p.section=$1 ${publicOnly ? "AND p.status='published'" : ""} AND ($2::text IS NULL OR p.category=$2) ORDER BY p.featured DESC,p.created_at DESC LIMIT 120`;
  try {
    const result = await db.query(primarySql, [section, category ?? null]);
    return result.rows as AffiliateProduct[];
  } catch (error) {
    // The schema migration is intentionally separate from code deployment.
    // Keep existing books/admin pages usable while a preview or environment
    // still points at a database that has not received the additive metrics migration.
    if ((error as { code?: string })?.code !== "42703") throw error;
    const fallbackSql = rankedProducts
      ? `SELECT * FROM (SELECT ${legacyColumns},ROW_NUMBER() OVER (PARTITION BY lower(NULLIF(BTRIM(p.category),'')) ORDER BY p.featured DESC,p.created_at DESC) AS category_rank FROM public.affiliate_products p WHERE p.section=$1 AND p.status='published' AND ($2::text IS NULL OR p.category=$2)) ranked WHERE category_rank<=5 ORDER BY category,featured DESC,created_at DESC LIMIT 120`
      : `SELECT ${legacyColumns} FROM public.affiliate_products p WHERE p.section=$1 ${publicOnly ? "AND p.status='published'" : ""} AND ($2::text IS NULL OR p.category=$2) ORDER BY p.featured DESC,p.created_at DESC LIMIT 120`;
    const fallback = await db.query(fallbackSql, [section, category ?? null]);
    return fallback.rows as AffiliateProduct[];
  }
}

export type AffiliateAdminCounts = {
  total: number;
  books: { total: number; draft: number; published: number };
  products: { total: number; draft: number; published: number };
  categories: Record<"women" | "kitchen" | "electronics" | "miscellaneous", number>;
};

export async function getAffiliateAdminCounts(): Promise<AffiliateAdminCounts> {
  const counts: AffiliateAdminCounts = {
    total: 0,
    books: { total: 0, draft: 0, published: 0 },
    products: { total: 0, draft: 0, published: 0 },
    categories: { women: 0, kitchen: 0, electronics: 0, miscellaneous: 0 },
  };
  const db = getPool();
  if (!db) return counts;
  const result = await db.query(
    `SELECT section,status,category,COUNT(*)::int AS count
       FROM public.affiliate_products
      GROUP BY section,status,category`
  );
  for (const row of result.rows as Array<{ section: AffiliateSection; status: "draft" | "published"; category: string | null; count: number }>) {
    const count = Number(row.count) || 0;
    counts.total += count;
    const sectionCounts = row.section === "books" ? counts.books : counts.products;
    sectionCounts.total += count;
    if (row.status === "draft" || row.status === "published") sectionCounts[row.status] += count;
    if (row.section === "products" && row.category && row.category in counts.categories) {
      counts.categories[row.category as keyof typeof counts.categories] += count;
    }
  }
  return counts;
}

export async function createAffiliateProduct(input: {
  slug: string; section: AffiliateSection; author: string; title: string; titleEn: string; description: string;
  descriptionEn: string; amazonUrl: string; affiliateUrl: string; imageUrl: string; category: string; subcategory: string; amazonRating?: number | null; amazonReviewCount?: number | null; amazonMonthlyBought?: number | null; amazonDataCheckedAt?: string | null; seoMetadata?: ProductSeoMetadata | null;
}) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const source = parseAmazonProductUrl(input.amazonUrl);
  const affiliate = verifiedAffiliateUrl(input.affiliateUrl || null);
  if (!source || (input.section === "products" && source.marketplace !== "amazon.com") || (input.affiliateUrl && !affiliate)) throw new Error("Amazon Products must use Amazon.com US product URLs");
  if (input.section === "products" && (!isAmazonProductCategory(input.category) || !isAmazonProductSubcategory(input.category, input.subcategory))) throw new Error("INVALID_PRODUCT_CATEGORY");
  if (input.section === "books" && source.asin) {
    const existing = await db.query(
      "SELECT id FROM public.affiliate_products WHERE section=$1 AND marketplace=$2 AND asin=$3 LIMIT 1",
      [input.section, source.marketplace, source.asin]
    );
    if (existing.rowCount) throw new Error("ASIN_ALREADY_EXISTS");
  }
  await db.query(
    `INSERT INTO public.affiliate_products (slug,section,marketplace,asin,author,title,title_en,description,description_en,amazon_url,affiliate_url,image_url,category,subcategory,amazon_rating,amazon_review_count,amazon_monthly_bought,amazon_data_checked_at,status,seo_metadata)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,'draft',$19::jsonb)`,
    [input.slug,input.section,source.marketplace,source.asin,input.author,input.title || input.titleEn,input.titleEn || null,input.description,input.descriptionEn,source.url,affiliate || null,input.imageUrl || null,input.category,input.subcategory,input.amazonRating ?? null,input.amazonReviewCount ?? null,input.amazonMonthlyBought ?? null,input.amazonDataCheckedAt || null,input.seoMetadata ? JSON.stringify(input.seoMetadata) : null]
  );
}

export async function createAffiliateImageDraft(input: { section: AffiliateSection; affiliateUrl: string; resolvedAmazonUrl: string; imageUrl: string }) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const affiliateUrl = input.affiliateUrl;
  if (!verifiedAffiliateUrl(affiliateUrl)) throw new Error("Invalid affiliate URL");
  const source = parseAmazonProductUrl(input.resolvedAmazonUrl);
  if (!source?.asin) throw new Error("Could not resolve Amazon product ASIN");
  if (input.section === "products" && source.marketplace !== "amazon.com") throw new Error("Amazon Products must use Amazon.com US product URLs");
  if (!input.imageUrl.startsWith("https://")) throw new Error("Invalid product image");
  if (input.section === "books") {
    const existing = await db.query(
      "SELECT id FROM public.affiliate_products WHERE section=$1 AND marketplace=$2 AND asin=$3 LIMIT 1",
      [input.section, source.marketplace, source.asin]
    );
    if (existing.rowCount) throw new Error("ASIN_ALREADY_EXISTS");
  }
  const slug = `amazon-${input.section}-${source.asin.toLowerCase()}-${Date.now().toString(36)}`;
  // The schema requires title and slug. A private sentinel is stored as the title;
  // admin presentation/edit forms must render it as an empty field until completed.
  const pendingTitle = `__pending__${source.asin}`;
  // Save the image and affiliate destination in the same INSERT so a failed
  // database write cannot leave behind a draft without its image.
  await db.query(
    `INSERT INTO public.affiliate_products
      (slug,section,marketplace,asin,title,title_en,description,description_en,image_url,amazon_url,affiliate_url,category,subcategory,status,author,seo_metadata)
     VALUES ($1,$2,$3,$4,$5,NULL,'','',$6,NULL,$7,'','', 'draft','',NULL)`,
    [slug,input.section,source.marketplace,source.asin,pendingTitle,input.imageUrl,affiliateUrl]
  );
  return { slug, asin: source.asin, section: input.section };
}

export async function updateAffiliateProduct(input: {
  id: string; slug: string; section: AffiliateSection; author: string; title: string; titleEn: string; description: string;
  descriptionEn: string; amazonUrl: string; affiliateUrl: string; imageUrl: string; category: string; subcategory: string; amazonRating?: number | null; amazonReviewCount?: number | null; amazonMonthlyBought?: number | null; amazonDataCheckedAt?: string | null; seoMetadata?: ProductSeoMetadata | null;
}) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const source = input.amazonUrl ? parseAmazonProductUrl(input.amazonUrl) : null;
  const affiliate = verifiedAffiliateUrl(input.affiliateUrl || null);
  if ((input.amazonUrl && !source) || (input.section === "products" && source?.marketplace !== "amazon.com") || (input.affiliateUrl && !affiliate)) throw new Error("Amazon Products must use Amazon.com US product URLs");
  if (input.section === "products" && (!isAmazonProductCategory(input.category) || !isAmazonProductSubcategory(input.category, input.subcategory))) throw new Error("INVALID_PRODUCT_CATEGORY");
  if (input.section === "products") {
    const current = await db.query("SELECT status FROM public.affiliate_products WHERE id=$1 LIMIT 1", [input.id]);
    if (current.rows[0]?.status === "published") {
      const categoryCount = await db.query(
        "SELECT COUNT(*)::int AS count FROM public.affiliate_products WHERE section='products' AND status='published' AND lower(btrim(category))=lower(btrim($1)) AND id<>$2",
        [input.category,input.id]
      );
      if (Number(categoryCount.rows[0]?.count || 0) >= 5) throw new Error("A maximum of five published products is allowed per category");
    }
  }
  const result = await db.query(
    `UPDATE public.affiliate_products SET slug=$1,section=$2,marketplace=COALESCE($3,marketplace),asin=COALESCE($4,asin),author=$5,title=$6,title_en=$7,description=$8,description_en=$9,amazon_url=CASE WHEN $10::text IS NOT NULL THEN $10 ELSE amazon_url END,affiliate_url=$11,image_url=$12,category=$13,subcategory=$14,amazon_rating=$15,amazon_review_count=$16,amazon_monthly_bought=$17,amazon_data_checked_at=$18,seo_metadata=$19::jsonb,updated_at=now() WHERE id=$20 RETURNING id`,
    [input.slug,input.section,source?.marketplace || null,source?.asin || null,input.author,input.title || input.titleEn,input.titleEn || null,input.description,input.descriptionEn,source?.url || null,affiliate || null,input.imageUrl || null,input.category,input.subcategory,input.amazonRating ?? null,input.amazonReviewCount ?? null,input.amazonMonthlyBought ?? null,input.amazonDataCheckedAt || null,input.seoMetadata ? JSON.stringify(input.seoMetadata) : null,input.id]
  );
  if (!result.rowCount) throw new Error("Affiliate product not found");
}
export async function setAffiliateProductStatus(id: string, status: "draft" | "published") {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const result = await db.query(`SELECT section,affiliate_url,title,title_en,image_url,slug,amazon_rating,amazon_monthly_bought FROM public.affiliate_products WHERE id=$1 LIMIT 1`, [id]);
  const product = result.rows[0] as { section: AffiliateSection; affiliate_url: string | null; title: string; title_en: string | null; image_url: string | null; slug: string; amazon_rating: number | null; amazon_monthly_bought: number | null } | undefined;
  if (!product) throw new Error("Affiliate product not found");
  if (status === "published") {
    if (!verifiedAffiliateUrl(product.affiliate_url)) throw new Error("A valid Amazon affiliate URL is required before publishing");
    if (!product.image_url || (!product.title_en?.trim() && (!product.title?.trim() || product.title.startsWith("__pending__")))) throw new Error("Complete the product title and image before publishing");
    if (product.section === "products") {
      const categoryRow = await db.query("SELECT category,subcategory FROM public.affiliate_products WHERE id=$1 LIMIT 1", [id]);
      const category = String(categoryRow.rows[0]?.category || "");
      const subcategory = String(categoryRow.rows[0]?.subcategory || "");
      if (!isAmazonProductCategory(category) || !isAmazonProductSubcategory(category, subcategory)) throw new Error("INVALID_PRODUCT_CATEGORY");
      if (!affiliateProductsEnabled()) throw new Error("Amazon Products publishing is locked until the Associates program is approved and configured");
      if (product.amazon_rating === null || Number(product.amazon_rating) < 4.4) throw new Error("Amazon product rating must be at least 4.4 before publishing");
      if (product.amazon_monthly_bought === null || product.amazon_monthly_bought < 1000) throw new Error("Amazon product must show at least 1,000 bought in the past month before publishing");
      const categoryCount = await db.query(
        `SELECT COUNT(*)::int AS count FROM public.affiliate_products WHERE section='products' AND status='published' AND lower(btrim(category))=lower(btrim((SELECT category FROM public.affiliate_products WHERE id=$1))) AND id<>$1`,
        [id]
      );
      if (Number(categoryCount.rows[0]?.count || 0) >= 5) throw new Error("A maximum of five published products is allowed per category");
    }
  }
  await db.query("UPDATE public.affiliate_products SET status=$1,updated_at=now() WHERE id=$2", [status,id]);
}
export async function deleteAffiliateProduct(id: string) {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const result = await db.query("DELETE FROM public.affiliate_products WHERE id=$1 RETURNING id", [id]);
  if (!result.rowCount) throw new Error("Affiliate product not found");
}

export async function saveAffiliateProductSeo(slug: string, seo: ProductSeoMetadata): Promise<void> {
  const db = getPool(); if (!db) throw new Error("DATABASE_URL is not configured");
  const result = await db.query(
    "UPDATE public.affiliate_products SET seo_metadata=$1::jsonb,updated_at=now() WHERE slug=$2 RETURNING id",
    [JSON.stringify(seo),slug]
  );
  if (!result.rowCount) throw new Error("Affiliate product not found");
}


export async function getPublishedAffiliateBook(slug: string): Promise<AffiliateProduct | null> {
  const db = getPool();
  if (!db) return null;
  const result = await db.query(
    `SELECT ${columns} FROM public.affiliate_products p WHERE p.slug=$1 AND p.section='books' AND p.status='published' LIMIT 1`,
    [slug]
  );
  return (result.rows[0] as AffiliateProduct | undefined) ?? null;
}
