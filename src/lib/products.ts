import { Pool } from "pg";
import { normalizeTshirtColors, type TshirtColorId } from "@/lib/tshirt-colors";

export type TshirtAudience = "men" | "women" | "children" | "everyone";
export type ProductSeoLocale = { title: string; description: string; keywords: string[]; imageAlt: string };
export type ProductSeoMetadata = {
  ar: ProductSeoLocale;
  en: ProductSeoLocale;
  suggestedSlug: string;
  generatedAt: string;
  model: string;
};

export type ShowcaseProduct = {
  slug: string; title: string; title_en: string | null; short_description: string; short_description_en: string | null; product_type: "tshirt"|"book";
  image_urls: string[]; tshirt_colors: TshirtColorId[]; tshirt_audience: TshirtAudience; amazon_url: string|null; category: string; featured: boolean;
  brand_slug: string; brand_name: string; author: string | null; seo_title: string|null; seo_description: string|null; keywords: string[]; seo_metadata: ProductSeoMetadata | null;
};
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
  return pool;
}
const fields = `p.slug,p.title,p.title_en,p.short_description,p.short_description_en,p.product_type,p.image_urls,p.tshirt_details,p.amazon_url,p.category,p.featured,b.slug AS brand_slug,b.display_name AS brand_name,p.seo_title,p.seo_description,p.keywords,p.seo_metadata`;
function normalizeSeoMetadata(value: unknown): ProductSeoMetadata | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const ar = data.ar && typeof data.ar === "object" ? data.ar as Record<string, unknown> : null;
  const en = data.en && typeof data.en === "object" ? data.en as Record<string, unknown> : null;
  if (!ar || !en || typeof ar.title !== "string" || typeof en.title !== "string") return null;
  return {
    ar: {
      title: ar.title,
      description: typeof ar.description === "string" ? ar.description : "",
      keywords: Array.isArray(ar.keywords) ? ar.keywords.filter((item): item is string => typeof item === "string") : [],
      imageAlt: typeof ar.imageAlt === "string" ? ar.imageAlt : "",
    },
    en: {
      title: en.title,
      description: typeof en.description === "string" ? en.description : "",
      keywords: Array.isArray(en.keywords) ? en.keywords.filter((item): item is string => typeof item === "string") : [],
      imageAlt: typeof en.imageAlt === "string" ? en.imageAlt : "",
    },
    suggestedSlug: typeof data.suggestedSlug === "string" ? data.suggestedSlug : "",
    generatedAt: typeof data.generatedAt === "string" ? data.generatedAt : "",
    model: typeof data.model === "string" ? data.model : "",
  };
}


function mapProduct(row: Record<string, unknown>): ShowcaseProduct {
  return {
    ...row,
    image_urls: Array.isArray(row.image_urls) ? row.image_urls as string[] : [],
    keywords: Array.isArray(row.keywords) ? row.keywords as string[] : [],
    seo_metadata: row.seo_metadata && typeof row.seo_metadata === "object" ? row.seo_metadata as ProductSeoMetadata : null,
    tshirt_colors: normalizeTshirtColors((row.tshirt_details as { colors?: unknown } | null)?.colors),
    tshirt_audience: normalizeTshirtAudience((row.tshirt_details as { audience?: unknown } | null)?.audience),
    author: typeof (row.tshirt_details as { author?: unknown } | null)?.author === "string" ? (row.tshirt_details as { author: string }).author : null,
  } as ShowcaseProduct;
}
export async function listPublishedProducts(brandSlug?: "teeloom"|"mohand-osman", featuredOnly=false): Promise<ShowcaseProduct[]> {
  const db=getPool(); if(!db) return [];
  const where=["p.status='published'"]; const values: string[]=[];
  if(brandSlug){values.push(brandSlug);where.push(`b.slug=$${values.length}`);}
  if(featuredOnly)where.push("p.featured=true");
  const result=await db.query(`SELECT ${fields} FROM products p JOIN brands b ON b.id=p.brand_id WHERE ${where.join(" AND ")} ORDER BY p.featured DESC,p.created_at DESC LIMIT 60`,values);
  return result.rows.map(mapProduct);
}
export async function listAdminProducts(): Promise<Array<{slug:string;title:string;title_en:string|null;status:string;brand_slug:string;short_description:string;short_description_en:string|null;amazon_url:string|null;image_urls:string[];tshirt_colors:TshirtColorId[];tshirt_audience:TshirtAudience;seo_title:string|null;seo_description:string|null;keywords:string[];seo_metadata:ProductSeoMetadata|null}>> {
 const db=getPool();if(!db)return [];
 const result=await db.query(`SELECT p.slug,p.title,p.title_en,p.status,b.slug AS brand_slug,p.short_description,p.short_description_en,p.amazon_url,p.image_urls,p.tshirt_details,p.seo_title,p.seo_description,p.keywords,p.seo_metadata FROM products p JOIN brands b ON b.id=p.brand_id ORDER BY p.created_at DESC LIMIT 100`);
 return result.rows.map(row=>({...row,image_urls:Array.isArray(row.image_urls)?row.image_urls:[],keywords:Array.isArray(row.keywords)?row.keywords:[],seo_metadata:normalizeSeoMetadata(row.seo_metadata),tshirt_colors:normalizeTshirtColors(row.tshirt_details?.colors),tshirt_audience:normalizeTshirtAudience(row.tshirt_details?.audience)}));
}
export async function listPublishedProductsForSeo(): Promise<Array<{slug:string;title:string;title_en:string|null;description:string;description_en:string|null;category:string;product_type:"book"|"tshirt";brand_slug:string;keywords:string[];seo_metadata:ProductSeoMetadata|null}>> {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const result=await db.query(`SELECT p.slug,p.title,p.title_en,p.short_description AS description,p.short_description_en AS description_en,p.category,p.product_type,b.slug AS brand_slug,p.keywords,p.seo_metadata FROM products p JOIN brands b ON b.id=p.brand_id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 60`);
 return result.rows.map(row=>({...row,keywords:Array.isArray(row.keywords)?row.keywords:[],seo_metadata:row.seo_metadata&&typeof row.seo_metadata==="object"?row.seo_metadata:null}));
}

export async function listAllBooksForSeo(): Promise<Array<{slug:string;title:string;title_en:string|null;description:string;description_en:string|null;category:string;product_type:"book";brand_slug:string}>> {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const result=await db.query(`SELECT p.slug,p.title,p.title_en,p.short_description AS description,p.short_description_en AS description_en,p.category,p.product_type,b.slug AS brand_slug FROM products p JOIN brands b ON b.id=p.brand_id WHERE p.product_type='book' AND p.slug NOT LIKE 'demo-%' ORDER BY p.created_at DESC`);
 return result.rows;
}
export async function saveProductSeo(slug:string, seo:ProductSeoMetadata, onlyPublished=false) {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const result=await db.query(`UPDATE products SET seo_title=$1,seo_description=$2,keywords=$3::text[],seo_metadata=$4::jsonb,updated_at=now() WHERE slug=$5 ${onlyPublished?"AND status='published'":""} RETURNING slug`,[seo.ar.title,seo.ar.description,Array.from(new Set([...seo.ar.keywords,...seo.en.keywords])).slice(0,30),JSON.stringify(seo),slug]);
 if(!result.rowCount)throw new Error("Product not found or is no longer published");
}

export async function createDraftProduct(input:{title:string;titleEn:string;slug:string;brand:"teeloom"|"mohand-osman";productType:"tshirt"|"book";description:string;descriptionEn:string;amazonUrl:string|null;images:string[];shirtColors:TshirtColorId[];shirtAudience:TshirtAudience;category?:string;author?:string}) {
 const db=getPool();
 if(!db) throw new Error("DATABASE_URL is not configured");
 await db.query(
  `INSERT INTO products (slug,brand_id,product_type,title,title_en,short_description,short_description_en,image_urls,amazon_url,tshirt_details,category,status)
   SELECT $1,id,$2,$3,$4,$5,$6,$7::jsonb,$8,$9::jsonb,$10,'draft' FROM brands WHERE slug=$11`,
  [input.slug,input.productType,input.title,input.titleEn || null,input.description,input.descriptionEn || null,JSON.stringify(input.images),input.amazonUrl,JSON.stringify(input.productType==="tshirt"?{colors:input.shirtColors,audience:input.shirtAudience}:{author:input.author || ""}),input.category || "",input.brand]
 );
}

export async function createKdpImageDraft(input:{asin:string;amazonUrl:string;imageUrl:string}) {
 const db=getPool();
 if(!db)throw new Error("DATABASE_URL is not configured");
 const asin=input.asin.toUpperCase();
 if(!/^[A-Z0-9]{10}$/.test(asin) || !verifiedAmazonUrl(input.amazonUrl) || !input.imageUrl.startsWith("https://")) throw new Error("Invalid KDP import data");
 const slug="kdp-"+asin.toLowerCase();
 const existing=await db.query("SELECT p.slug FROM products p JOIN brands b ON b.id=p.brand_id WHERE b.slug='mohand-osman' AND p.product_type='book' AND (p.slug=$1 OR p.amazon_url ~* $2) LIMIT 1",[slug,asin]);
 if(existing.rowCount)throw new Error("KDP_BOOK_ALREADY_EXISTS");
 await db.query(
  `INSERT INTO products (slug,brand_id,product_type,title,title_en,short_description,short_description_en,image_urls,amazon_url,tshirt_details,category,status)
   SELECT $1,id,'book',$2,NULL,'','',$3::jsonb,$4,'{"author":""}'::jsonb,'Books','draft' FROM brands WHERE slug='mohand-osman'`,
  [slug,"KDP draft "+asin,JSON.stringify([input.imageUrl]),input.amazonUrl]
 );
 return {slug,asin};
}

export async function updateProductDetails(input:{slug:string;title:string;titleEn:string;description:string;descriptionEn:string;amazonUrl:string|null;images:string[];shirtColors:TshirtColorId[];shirtAudience:TshirtAudience}) {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const current=await db.query("SELECT status,product_type FROM products WHERE slug=$1 LIMIT 1",[input.slug]);
 if(!current.rows[0])throw new Error("Product not found");
 if(current.rows[0].status==="published" && (!verifiedAmazonUrl(input.amazonUrl) || input.images.length===0 || input.images.some(url=>!url.startsWith("https://")) || (current.rows[0].product_type==="tshirt" && input.shirtColors.length===0))) throw new Error("Published products need a valid Amazon URL, image, and selected shirt colors");
 const result=await db.query(
  `UPDATE products SET title=$1,title_en=$2,short_description=$3,short_description_en=$4,amazon_url=$5,image_urls=$6::jsonb,
   tshirt_details=CASE WHEN product_type='tshirt' THEN COALESCE(tshirt_details,'{}'::jsonb) || jsonb_build_object('colors',$8::jsonb,'audience',$9::text) ELSE tshirt_details END,
   updated_at=now() WHERE slug=$7 RETURNING id`,
  [input.title,input.titleEn || null,input.description,input.descriptionEn || null,input.amazonUrl,JSON.stringify(input.images),input.slug,JSON.stringify(input.shirtColors),input.shirtAudience]
 );
 if(!result.rowCount)throw new Error("Product not found");
}

export async function setProductStatus(slug:string,status:"draft"|"published") {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 if(status==="published"){
  const check=await db.query("SELECT amazon_url,image_urls,product_type,tshirt_details FROM products WHERE slug=$1 LIMIT 1",[slug]);
  const product=check.rows[0];
  const images=Array.isArray(product?.image_urls)?product.image_urls:[];
  const shirtColors=normalizeTshirtColors(product?.tshirt_details?.colors);
  if(!product || !verifiedAmazonUrl(product.amazon_url) || images.length===0 || images.some((url:string)=>typeof url!=="string" || !url.startsWith("https://")) || (product.product_type==="tshirt" && shirtColors.length===0)) {
   throw new Error("Product needs a valid Amazon URL, image, and selected shirt colors before publishing");
  }
 }
 await db.query("UPDATE products SET status=$1,updated_at=now() WHERE slug=$2",[status,slug]);
}


export async function deleteProduct(slug: string) {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const result=await db.query("DELETE FROM products WHERE slug=$1 RETURNING slug",[slug]);
 if(!result.rowCount)throw new Error("Product not found");
}

export async function getAdminProduct(slug:string): Promise<ShowcaseProduct|null> {
 const db=getPool();if(!db)return null;
 const result=await db.query(`SELECT ${fields} FROM products p JOIN brands b ON b.id=p.brand_id WHERE p.slug=$1 LIMIT 1`,[slug]);
 if(!result.rows[0])return null;return mapProduct(result.rows[0]);
}
export async function getPublishedProduct(slug:string): Promise<ShowcaseProduct|null> {
 const db=getPool();if(!db)return null;
 const result=await db.query(`SELECT ${fields} FROM products p JOIN brands b ON b.id=p.brand_id WHERE p.status='published' AND p.slug=$1 LIMIT 1`,[slug]);
 if(!result.rows[0])return null;return mapProduct(result.rows[0]);
}
export function normalizeTshirtAudience(value: unknown): TshirtAudience {
 return value === "men" || value === "women" || value === "children" || value === "everyone" ? value : "men";
}
export function verifiedAmazonUrl(value:string|null):string|null {
 if(!value)return null;
 try {const url=new URL(value);if(url.protocol!=="https:")return null;
 const host=url.hostname.toLowerCase();if(host!=="amazon.com"&&!host.endsWith(".amazon.com")&&host!=="amazon.co.uk"&&!host.endsWith(".amazon.co.uk")&&host!=="amazon.eg"&&!host.endsWith(".amazon.eg")&&host!=="amazon.sa"&&!host.endsWith(".amazon.sa")&&host!=="amazon.ae"&&!host.endsWith(".amazon.ae"))return null;
 return url.toString();}catch{return null;}
}
