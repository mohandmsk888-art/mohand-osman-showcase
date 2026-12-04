import { Pool } from "pg";

export type ShowcaseProduct = {
  slug: string; title: string; short_description: string; product_type: "tshirt"|"book";
  image_urls: string[]; amazon_url: string|null; category: string; featured: boolean;
  brand_slug: string; brand_name: string; seo_title: string|null; seo_description: string|null;
};
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, ssl: { rejectUnauthorized: false } });
  return pool;
}
const fields = `p.slug,p.title,p.short_description,p.product_type,p.image_urls,p.amazon_url,p.category,p.featured,b.slug AS brand_slug,b.display_name AS brand_name,p.seo_title,p.seo_description`;
export async function listPublishedProducts(brandSlug?: "teeloom"|"mohand-osman", featuredOnly=false): Promise<ShowcaseProduct[]> {
  const db=getPool(); if(!db) return [];
  const where=["p.status='published'"]; const values: string[]=[];
  if(brandSlug){values.push(brandSlug);where.push(`b.slug=$${values.length}`);}
  if(featuredOnly)where.push("p.featured=true");
  const result=await db.query(`SELECT ${fields} FROM products p JOIN brands b ON b.id=p.brand_id WHERE ${where.join(" AND ")} ORDER BY p.featured DESC,p.created_at DESC LIMIT 60`,values);
  return result.rows.map((row)=>({...row,image_urls:Array.isArray(row.image_urls)?row.image_urls:[]}));
}
export async function listAdminProducts(): Promise<Array<{slug:string;title:string;status:string;brand_slug:string;short_description:string;amazon_url:string|null;image_urls:string[]}>> {
 const db=getPool();if(!db)return [];
 const result=await db.query(`SELECT p.slug,p.title,p.status,b.slug AS brand_slug,p.short_description,p.amazon_url,p.image_urls FROM products p JOIN brands b ON b.id=p.brand_id ORDER BY p.created_at DESC LIMIT 100`);
 return result.rows.map(row=>({...row,image_urls:Array.isArray(row.image_urls)?row.image_urls:[]}));
}

export async function createDraftProduct(input:{title:string;slug:string;brand:"teeloom"|"mohand-osman";productType:"tshirt"|"book";description:string;amazonUrl:string;images:string[]}) {
 const db=getPool();
 if(!db) throw new Error("DATABASE_URL is not configured");
 await db.query(
  `INSERT INTO products (slug,brand_id,product_type,title,short_description,image_urls,amazon_url,status)
   SELECT $1,id,$2,$3,$4,$5::jsonb,$6,'draft' FROM brands WHERE slug=$7`,
  [input.slug,input.productType,input.title,input.description,JSON.stringify(input.images),input.amazonUrl,input.brand]
 );
}


export async function updateProductDetails(input:{slug:string;title:string;description:string;amazonUrl:string;images:string[]}) {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 const result=await db.query(
  "UPDATE products SET title=$1,short_description=$2,amazon_url=$3,image_urls=$4::jsonb,updated_at=now() WHERE slug=$5 RETURNING id",
  [input.title,input.description,input.amazonUrl,JSON.stringify(input.images),input.slug]
 );
 if(!result.rowCount)throw new Error("Product not found");
}

export async function setProductStatus(slug:string,status:"draft"|"published") {
 const db=getPool();if(!db)throw new Error("DATABASE_URL is not configured");
 if(status==="published"){
  const check=await db.query("SELECT amazon_url,image_urls FROM products WHERE slug=$1 LIMIT 1",[slug]);
  const product=check.rows[0];
  const images=Array.isArray(product?.image_urls)?product.image_urls:[];
  if(!product || !verifiedAmazonUrl(product.amazon_url) || images.length===0 || images.some((url:string)=>typeof url!=="string" || !url.startsWith("https://"))) {
   throw new Error("Product needs a valid Amazon URL and at least one HTTPS image before publishing");
  }
 }
 await db.query("UPDATE products SET status=$1,updated_at=now() WHERE slug=$2",[status,slug]);
}

export async function getPublishedProduct(slug:string): Promise<ShowcaseProduct|null> {
 const db=getPool();if(!db)return null;
 const result=await db.query(`SELECT ${fields} FROM products p JOIN brands b ON b.id=p.brand_id WHERE p.status='published' AND p.slug=$1 LIMIT 1`,[slug]);
 if(!result.rows[0])return null;const row=result.rows[0];return {...row,image_urls:Array.isArray(row.image_urls)?row.image_urls:[]};
}

export function verifiedAmazonUrl(value:string|null):string|null {
 if(!value)return null;
 try {const url=new URL(value);if(url.protocol!=="https:")return null;
 const host=url.hostname.toLowerCase();if(host!=="amazon.com"&&!host.endsWith(".amazon.com")&&host!=="amazon.co.uk"&&!host.endsWith(".amazon.co.uk")&&host!=="amazon.eg"&&!host.endsWith(".amazon.eg")&&host!=="amazon.sa"&&!host.endsWith(".amazon.sa")&&host!=="amazon.ae"&&!host.endsWith(".amazon.ae"))return null;
 return url.toString();}catch{return null;}
}
