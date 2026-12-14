import { Pool } from "pg";
import { parseAmazonProductUrl } from "@/lib/affiliate";
import { listBookCategories } from "@/lib/book-categories";

type Source = "own" | "affiliate";
type ClassificationInput = {
  source: Source; id: string; title: string; author?: string; description: string;
  amazonUrl?: string | null;
};
type ModelCategory = { name: string; confidence: number };

let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
const normalize = (value: string) => value.toLocaleLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const categoryAliases: Record<string, string> = {
  "arts crafts coloring": "art coloring creativity",
  "arts crafts and coloring": "art coloring creativity",
  "personal development journals": "journals personal growth",
  "education reference": "education learning",
  "spirituality astrology": "astrology spirituality"
};
function canonical(value: string) {
  const key = normalize(value);
  return categoryAliases[key] || key;
}

async function readAmazonCategories(url: string): Promise<string[]> {
  const parsed = parseAmazonProductUrl(url);
  if (!parsed?.asin) return [];
  const candidates = [parsed.url, `https://www.${parsed.marketplace}/dp/${parsed.asin}`];
  for (const candidate of [...new Set(candidates)]) {
    try {
      const response = await fetch(candidate, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; BookCatalogBot/1.0)", "Accept-Language": "en-US,en;q=0.9" },
        cache: "no-store", signal: AbortSignal.timeout(9000)
      });
      if (!response.ok) continue;
      const html = await response.text();
      const breadcrumb = html.match(/<div[^>]+id=["']wayfinding-breadcrumbs_container["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] || "";
      const browseRoot = html.match(/<div[^>]+id=["']zg_browseRoot["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] || "";
      const strip = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
      const crumbs = [...breadcrumb.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)].map(match => strip(match[1])).filter(Boolean);
      const labels = [...browseRoot.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)].map(match => strip(match[1])).filter(Boolean);
      const combined = [...new Set([...crumbs, ...labels].filter(value => value.length >= 3 && value.length < 80 && !/^\d+$/.test(value)))].slice(0, 12);
      if (combined.length) return combined;
    } catch { /* Amazon may block automated requests or vary by marketplace. */ }
  }
  return [];
}

async function classifyWithAI(input: ClassificationInput, amazonCategories: string[], existing: string[]): Promise<ModelCategory[]> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID, token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) return [];
  const prompt = `Choose up to 3 broad MAIN categories for this English-language book. There are NO subcategories. Reuse one of the existing main categories whenever it fits; suggest a new broad main category only if none fits. Amazon page category labels are primary evidence when available; otherwise use title, author and description. Never use sales rank or BSR. Return JSON only: {"categories":[{"name":"existing or concise broad category name","confidence":0.0}]}. Existing main categories: ${JSON.stringify(existing)}. Amazon page labels: ${JSON.stringify(amazonCategories)}. Title: ${input.title}. Author: ${input.author || ""}. Description: ${input.description.slice(0,3500)}`;
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, max_tokens: 500 }), cache: "no-store", signal: AbortSignal.timeout(18000)
    });
    if (!response.ok) return [];
    const payload = await response.json() as { success?: boolean; result?: { response?: string } };
    const raw = payload.result?.response || "";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()) as { categories?: unknown };
    if (!Array.isArray(parsed.categories)) return [];
    return parsed.categories.slice(0, 3).flatMap(item => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      const name = String(row.name || "").trim().slice(0, 90);
      const confidence = Number(row.confidence);
      return name && Number.isFinite(confidence) && confidence >= 0.72 ? [{ name, confidence }] : [];
    });
  } catch { return []; }
}

function localSuggestions(input: ClassificationInput): ModelCategory[] {
  const text = normalize([input.title, input.author || "", input.description].join(" "));
  const rules: Array<{ terms: string[]; name: string }> = [
    { terms: ["sudoku", "crossword", "word search", "logic puzzle", "brain teaser", "puzzle book", "riddle"], name: "Puzzles & Brain Games" },
    { terms: ["coloring book", "colouring book", "face chart", "drawing", "sketch", "craft"], name: "Art, Coloring & Creativity" },
    { terms: ["blood pressure", "blood sugar", "glucose log", "health log", "wellness", "nutrition", "medical"], name: "Health & Wellness" },
    { terms: ["mindfulness", "meditation", "calm mind", "stress relief", "self help", "personal growth", "habits"], name: "Journals & Personal Growth" },
    { terms: ["journal", "journaling", "diary", "notebook", "daily planner", "log book"], name: "Personal Development & Journals" },
    { terms: ["picture book", "children", "kids", "early reader", "young reader", "bedtime story"], name: "Children's Books" },
    { terms: ["fantasy", "romance", "mystery", "thriller", "fiction", "novel", "viking"], name: "Fiction & Literature" },
    { terms: ["creative writing", "story writing", "education", "learning", "workbook", "study guide"], name: "Education & Learning" },
    { terms: ["cookbook", "recipe", "cooking", "food"], name: "Cooking & Food" },
    { terms: ["astrology", "zodiac", "spirituality", "tarot"], name: "Astrology & Spirituality" },
    { terms: ["business", "entrepreneur", "finance", "investing", "money"], name: "Business & Money" },
    { terms: ["biography", "memoir", "history", "historical"], name: "History & Biography" },
    { terms: ["travel", "hiking", "outdoor", "camping"], name: "Travel & Outdoors" }
  ];
  const selected = rules.find(rule => rule.terms.some(term => text.includes(normalize(term))));
  return selected ? [{ name: selected.name, confidence: 0.82 }] : [];
}

async function resolveMainCategory(name: string): Promise<string | null> {
  const database = db();
  let categories = (await listBookCategories(false)).filter(category => !category.parent_id && category.is_active);
  let category = categories.find(item => canonical(item.name_en) === canonical(name));
  if (category) return category.id;
  const slug = canonical(name).replace(/ /g, "-").slice(0, 70).replace(/-+$/, "");
  if (!slug) return null;
  try {
    const inserted = await database.query(
      "INSERT INTO public.book_categories (slug,name_en,description_en,parent_id,sort_order,is_active) VALUES ($1,$2,NULL,NULL,90,true) ON CONFLICT (slug) DO NOTHING RETURNING id",
      [slug, name]
    );
    const id = inserted.rows[0]?.id || (await database.query("SELECT id FROM public.book_categories WHERE slug=$1 AND parent_id IS NULL", [slug])).rows[0]?.id;
    if (!id) return null;
    categories = (await listBookCategories(false)).filter(item => !item.parent_id && item.is_active);
    category = categories.find(item => item.id === String(id));
    return category?.id || String(id);
  } catch { return null; }
}

export async function autoClassifyBook(input: ClassificationInput): Promise<{ assigned: number; source: "amazon" | "description" | "both" | "none" }> {
  if (input.source === "affiliate") {
    const allowed = await db().query("SELECT id FROM public.affiliate_products WHERE id=$1 AND section='books'", [input.id]);
    if (!allowed.rowCount) return { assigned: 0, source: "none" };
  } else {
    const allowed = await db().query("SELECT id FROM public.products WHERE id=$1 AND product_type='book'", [input.id]);
    if (!allowed.rowCount) return { assigned: 0, source: "none" };
  }
  const trackingTable = await db().query("SELECT to_regclass('public.book_category_assignment_sources') AS table_name");
  if (!trackingTable.rows[0]?.table_name) return { assigned: 0, source: "none" };

  const amazonCategories = input.amazonUrl ? await readAmazonCategories(input.amazonUrl) : [];
  const existing = (await listBookCategories(false)).filter(category => !category.parent_id).map(category => category.name_en);
  const aiSuggestions = await classifyWithAI(input, amazonCategories, existing);
  const suggestions = aiSuggestions.length ? aiSuggestions : localSuggestions(input);
  const assignedCategories: Array<{ id: string; confidence: number }> = [];
  for (const suggestion of suggestions) {
    const id = await resolveMainCategory(suggestion.name);
    if (id && !assignedCategories.some(item => item.id === id)) assignedCategories.push({ id, confidence: suggestion.confidence });
  }
  const categoryIds = assignedCategories.map(item => item.id);
  if (!categoryIds.length) return { assigned: 0, source: "none" };

  const client = await db().connect();
  const table = input.source === "own" ? "public.book_product_categories" : "public.affiliate_book_categories";
  const fk = input.source === "own" ? "product_id" : "affiliate_product_id";
  try {
    await client.query("BEGIN");
    await client.query(
      `DELETE FROM ${table} WHERE ${fk}=$1 AND category_id IN (SELECT category_id FROM public.book_category_assignment_sources WHERE source_type=$2 AND source_id=$1)`,
      [input.id, input.source]
    );
    await client.query("DELETE FROM public.book_category_assignment_sources WHERE source_type=$1 AND source_id=$2", [input.source, input.id]);
    for (const categoryId of categoryIds) {
      await client.query(`INSERT INTO ${table} (${fk},category_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [input.id, categoryId]);
      await client.query(
        `INSERT INTO public.book_category_assignment_sources (source_type,source_id,category_id,source,amazon_categories,confidence)
         VALUES ($1,$2,$3,$4,$5::text[],$6) ON CONFLICT (source_type,source_id,category_id)
         DO UPDATE SET source=EXCLUDED.source,amazon_categories=EXCLUDED.amazon_categories,confidence=EXCLUDED.confidence,updated_at=now()`,
        [input.source, input.id, categoryId, aiSuggestions.length && amazonCategories.length ? "both" : "description", amazonCategories, assignedCategories.find(item => item.id === categoryId)?.confidence || 0.8]
      );
    }
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }

  const primary = await db().query(
    "SELECT name_en FROM public.book_categories WHERE id=$1 AND parent_id IS NULL LIMIT 1",
    [categoryIds[0]]
  );
  const categoryName = primary.rows[0]?.name_en as string | undefined;
  if (categoryName) {
    if (input.source === "affiliate") {
      await db().query(
        "UPDATE public.affiliate_products SET category=$1,subcategory='',updated_at=now() WHERE id=$2 AND section='books'",
        [categoryName, input.id]
      );
    } else {
      await db().query(
        "UPDATE public.products SET category=$1,updated_at=now() WHERE id=$2 AND product_type='book'",
        [categoryName, input.id]
      );
    }
  }
  return { assigned: categoryIds.length, source: aiSuggestions.length && amazonCategories.length ? "both" : "description" };
}

export async function autoClassifyOwnBookBySlug(slug: string) {
  const result = await db().query(
    `SELECT p.id,p.title,COALESCE(p.title_en,'') AS title_en,p.short_description,p.short_description_en,p.amazon_url,
            COALESCE(p.tshirt_details->>'author','') AS author
       FROM public.products p JOIN public.brands b ON b.id=p.brand_id
      WHERE p.slug=$1 AND p.product_type='book' AND b.slug='mohand-osman' LIMIT 1`,
    [slug]
  );
  const row = result.rows[0];
  if (!row) return { assigned: 0, source: "none" as const };
  return autoClassifyBook({ source: "own", id: String(row.id), title: row.title_en || row.title, author: row.author,
    description: [row.short_description_en, row.short_description].filter(Boolean).join("\n"), amazonUrl: row.amazon_url });
}

export async function autoClassifyAffiliateBookById(id: string) {
  const result = await db().query(
    "SELECT id,title,title_en,author,description,description_en,amazon_url FROM public.affiliate_products WHERE id=$1 AND section='books' LIMIT 1",
    [id]
  );
  const row = result.rows[0];
  if (!row) return { assigned: 0, source: "none" as const };
  return autoClassifyBook({ source: "affiliate", id: String(row.id), title: row.title_en || row.title, author: row.author,
    description: [row.description_en, row.description].filter(Boolean).join("\n"), amazonUrl: row.amazon_url });
}

export async function autoClassifyAffiliateBookBySlug(slug: string) {
  const result = await db().query("SELECT id FROM public.affiliate_products WHERE slug=$1 AND section='books' LIMIT 1", [slug]);
  if (!result.rows[0]) return { assigned: 0, source: "none" as const };
  return autoClassifyAffiliateBookById(String(result.rows[0].id));
}
