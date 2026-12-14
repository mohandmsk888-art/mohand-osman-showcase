import { Pool } from "pg";
import { parseAmazonProductUrl } from "@/lib/affiliate";
import { listBookCategories } from "@/lib/book-categories";

type Source = "own" | "affiliate";
type ClassificationInput = {
  source: Source; id: string; title: string; author?: string; description: string;
  amazonUrl?: string | null;
};

let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
const normalize = (value: string) => value.toLocaleLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const aliases: Record<string, string> = {
  "mindful living": "mindfulness", "mindfulness meditation": "mindfulness",
  "brain teasers": "logic puzzles", "puzzle books": "logic puzzles",
  "makeup": "beauty makeup", "beauty": "beauty makeup",
  "food and cooking": "cooking food", "cookery": "cooking food",
  "self help": "personal development", "self improvement": "personal development",
  "young adult": "middle grade", "kids books": "children s books",
  "historical": "historical fiction", "sci fi": "science fiction"
};
function canonical(value: string) { const key = normalize(value); return aliases[key] || key; }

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
      // Best Sellers Rank and numeric browse-node IDs are never category labels.
      if (combined.length) return combined;
    } catch { /* Amazon may block automated requests or vary by marketplace. */ }
  }
  return [];
}

type ModelCategory = { parent: string; child: string; confidence: number };
async function classifyWithAI(input: ClassificationInput, amazonCategories: string[], existing: Array<{name_en:string; parent_name_en:string|null}>): Promise<ModelCategory[]> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID, token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) return [];
  const prompt = `Classify this English-language book into up to 3 precise bookstore categories. Amazon page categories, when present, are the primary evidence; otherwise infer only from title, author and description. Reuse an existing category or its synonym whenever possible. Propose a new parent/child only when no existing option fits. Never interpret sales rank or BSR as a category. Return JSON only: {"categories":[{"parent":"existing or concise parent name","child":"existing or concise child name","confidence":0.0}]}. Confidence 0..1. Existing category tree: ${JSON.stringify(existing)}. Amazon page categories: ${JSON.stringify(amazonCategories)}. Title: ${input.title}. Author: ${input.author || ""}. Description: ${input.description.slice(0,3500)}`;
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`, {
      method:"POST", headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
      body:JSON.stringify({prompt,max_tokens:700}), cache:"no-store", signal:AbortSignal.timeout(18000)
    });
    if (!response.ok) return [];
    const payload = await response.json() as {success?:boolean;result?:{response?:string}};
    const raw = payload.result?.response || "";
    const parsed = JSON.parse(raw.replace(/```json|\`\`\`/g,"").trim()) as {categories?:unknown};
    if (!Array.isArray(parsed.categories)) return [];
    return parsed.categories.slice(0,3).flatMap(item => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string,unknown>;
      const parent = String(row.parent || "").trim().slice(0,90), child = String(row.child || "").trim().slice(0,90);
      const confidence = Number(row.confidence);
      return parent && child && Number.isFinite(confidence) && confidence >= 0.78 ? [{parent,child,confidence}] : [];
    });
  } catch { return []; }
}

function localSuggestions(input: ClassificationInput): ModelCategory[] {
  const text = normalize([input.title,input.author || "",input.description].join(" "));
  // Conservative, deterministic fallbacks. These narrow rules are safe enough to
  // create a missing category when the AI service is unavailable; vague matches
  // are intentionally excluded to avoid polluting the taxonomy.
  const rules: Array<{terms:string[];parent:string;child:string}> = [
    {terms:["sudoku"],parent:"Puzzles & Brain Games",child:"Sudoku"},
    {terms:["logic puzzle","brain teaser","crossword","word search","puzzle book"],parent:"Puzzles & Brain Games",child:"Logic Puzzles"},
    {terms:["coloring book","colouring book"],parent:"Art, Coloring & Creativity",child:"Coloring Books"},
    {terms:["makeup face chart","face chart coloring","makeup coloring"],parent:"Art, Coloring & Creativity",child:"Beauty & Makeup"},
    {terms:["cookbook","recipe book"],parent:"Cooking & Food",child:"Cookbooks"},
    {terms:["blood pressure log","blood sugar log","glucose log","health log book"],parent:"Health & Wellness",child:"Health Tracking"},
    {terms:["mindfulness","meditation","calm mind","stress relief"],parent:"Health & Wellness",child:"Mindfulness"},
    {terms:["journal","journaling","diary"],parent:"Journals & Personal Growth",child:"Journaling"},
    {terms:["self reflection","self-reflection","personal growth"],parent:"Journals & Personal Growth",child:"Self-Reflection"},
    {terms:["astrology workbook","zodiac workbook","birth chart","natal chart"],parent:"Astrology & Spirituality",child:"Astrology Workbooks"},
    {terms:["creative writing","story writing","write a story"],parent:"Education & Learning",child:"Creative Writing"},
    {terms:["fantasy novel","fantasy fiction","viking coloring","dragon coloring"],parent:"Fiction & Literature",child:"Fantasy"},
    {terms:["romance novel","romance fiction","love story"],parent:"Fiction & Literature",child:"Romance"},
    {terms:["world war ii","world war 2","wwii"],parent:"Fiction & Literature",child:"World War II Fiction"},
    {terms:["picture book","early reader","children's picture"],parent:"Children's Books",child:"Picture Books"}
  ];
  const selected = rules.find(rule => rule.terms.some(term => text.includes(normalize(term))));
  return selected ? [{parent:selected.parent,child:selected.child,confidence:0.82}] : [];
}

async function resolveCategory(parentName: string, childName: string): Promise<string | null> {
  const database = db();
  let categories = await listBookCategories(false);
  const find = (name: string, parentId?: string | null) => categories.find(category =>
    canonical(category.name_en) === canonical(name) && (parentId === undefined || category.parent_id === parentId));
  let parent: Awaited<ReturnType<typeof listBookCategories>>[number] | null | undefined = find(parentName, null);
  if (!parent) {
    const slug = canonical(parentName).replace(/ /g,"-").slice(0,70).replace(/-+$/,"");
    if (!slug) return null;
    try {
      const inserted = await database.query(
        "INSERT INTO public.book_categories (slug,name_en,sort_order,is_active) VALUES ($1,$2,90,true) ON CONFLICT (slug) DO NOTHING RETURNING id",
        [slug,parentName]
      );
      const parentId = inserted.rows[0]?.id || (await database.query("SELECT id FROM public.book_categories WHERE slug=$1",[slug])).rows[0]?.id;
      if (!parentId) return null;
      categories = await listBookCategories(false);
      parent = categories.find(category => category.id === String(parentId)) || null;
    } catch { return null; }
  }
  if (!parent) return null;
  const child = find(childName, parent.id);
  if (!child) {
    const slugPart = canonical(childName).replace(/ /g,"-").slice(0,65).replace(/-+$/,"");
    if (!slugPart) return parent.id;
    const slug = `${parent.slug}-${slugPart}`;
    try {
      const inserted = await database.query(
        "INSERT INTO public.book_categories (slug,name_en,parent_id,sort_order,is_active) VALUES ($1,$2,$3,90,true) ON CONFLICT (slug) DO NOTHING RETURNING id",
        [slug,childName,parent.id]
      );
      const childId = inserted.rows[0]?.id || (await database.query("SELECT id FROM public.book_categories WHERE slug=$1",[slug])).rows[0]?.id;
      return childId ? String(childId) : parent.id;
    } catch { return parent.id; }
  }
  return child.id;
}

export async function autoClassifyBook(input: ClassificationInput): Promise<{assigned:number; source:"amazon"|"description"|"both"|"none"}> {
  if (input.source === "affiliate") {
    const allowed = await db().query("SELECT id FROM public.affiliate_products WHERE id=$1 AND section='books'",[input.id]);
    if (!allowed.rowCount) return {assigned:0,source:"none"};
  } else {
    const allowed = await db().query("SELECT id FROM public.products WHERE id=$1 AND product_type='book'",[input.id]);
    if (!allowed.rowCount) return {assigned:0,source:"none"};
  }
  const trackingTable = await db().query("SELECT to_regclass('public.book_category_assignment_sources') AS table_name");
  if (!trackingTable.rows[0]?.table_name) return {assigned:0,source:"none"};
  const amazonCategories = input.amazonUrl ? await readAmazonCategories(input.amazonUrl) : [];
  const existing = (await listBookCategories(false)).map(category => ({name_en:category.name_en,parent_name_en:category.parent_name_en}));
  const aiSuggestions = await classifyWithAI(input,amazonCategories,existing);
  const suggestions = aiSuggestions.length ? aiSuggestions : localSuggestions(input);
  const categoryIds: string[] = [];
  const accepted: Array<{id:string;confidence:number}> = [];
  for (const suggestion of suggestions) {
    const id = await resolveCategory(suggestion.parent,suggestion.child);
    if (id && !categoryIds.includes(id)) { categoryIds.push(id); accepted.push({id,confidence:suggestion.confidence}); }
  }
  if (!categoryIds.length) return {assigned:0,source:amazonCategories.length?"amazon":"none"};
  const client = await db().connect();
  const table = input.source === "own" ? "public.book_product_categories" : "public.affiliate_book_categories";
  const fk = input.source === "own" ? "product_id" : "affiliate_product_id";
  try {
    await client.query("BEGIN");
    await client.query(`DELETE FROM ${table} WHERE ${fk}=$1 AND category_id IN (SELECT category_id FROM public.book_category_assignment_sources WHERE source_type=$2 AND source_id=$1)`,[input.id,input.source]);
    await client.query("DELETE FROM public.book_category_assignment_sources WHERE source_type=$1 AND source_id=$2",[input.source,input.id]);
    for (const categoryId of categoryIds) {
      await client.query(`INSERT INTO ${table} (${fk},category_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,[input.id,categoryId]);
      await client.query(
        `INSERT INTO public.book_category_assignment_sources (source_type,source_id,category_id,source,amazon_categories,confidence)
         VALUES ($1,$2,$3,$4,$5::text[],$6) ON CONFLICT (source_type,source_id,category_id)
         DO UPDATE SET source=EXCLUDED.source,amazon_categories=EXCLUDED.amazon_categories,confidence=EXCLUDED.confidence,updated_at=now()`,
        [input.source,input.id,categoryId,aiSuggestions.length && amazonCategories.length ? "both" : "description",amazonCategories,accepted.find(item=>item.id===categoryId)?.confidence || 0.8]
      );
    }
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }

  // Keep the legacy category fields used by the edit forms in sync with the
  // first assigned taxonomy path. The normalized many-to-many links remain
  // the source of truth for browsing and multi-category assignments.
  const primary = await db().query(
    `SELECT c.name_en AS child_name, parent.name_en AS parent_name
       FROM public.book_categories c
       LEFT JOIN public.book_categories parent ON parent.id = c.parent_id
      WHERE c.id = ANY($1::uuid[])
      ORDER BY COALESCE(parent.sort_order, c.sort_order), parent.name_en NULLS FIRST, c.sort_order, c.name_en
      LIMIT 1`,
    [categoryIds]
  );
  const selected = primary.rows[0] as {child_name:string; parent_name:string|null} | undefined;
  if (selected) {
    if (input.source === "affiliate") {
      await db().query(
        "UPDATE public.affiliate_products SET category=$1,subcategory=$2,updated_at=now() WHERE id=$3 AND section='books'",
        [selected.parent_name || selected.child_name, selected.parent_name ? selected.child_name : "", input.id]
      );
    } else {
      await db().query(
        "UPDATE public.products SET category=$1,updated_at=now() WHERE id=$2 AND product_type='book'",
        [selected.parent_name || selected.child_name, input.id]
      );
    }
  }
  return {assigned:categoryIds.length,source:aiSuggestions.length && amazonCategories.length ? "both" : "description"};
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
  if (!row) return {assigned:0,source:"none" as const};
  return autoClassifyBook({source:"own",id:String(row.id),title:row.title_en || row.title,author:row.author,
    description:[row.short_description_en,row.short_description].filter(Boolean).join("\n"),amazonUrl:row.amazon_url});
}

export async function autoClassifyAffiliateBookById(id: string) {
  const result = await db().query(
    "SELECT id,title,title_en,author,description,description_en,amazon_url FROM public.affiliate_products WHERE id=$1 AND section='books' LIMIT 1",
    [id]
  );
  const row = result.rows[0];
  if (!row) return {assigned:0,source:"none" as const};
  return autoClassifyBook({source:"affiliate",id:String(row.id),title:row.title_en || row.title,author:row.author,
    description:[row.description_en,row.description].filter(Boolean).join("\n"),amazonUrl:row.amazon_url});
}

export async function autoClassifyAffiliateBookBySlug(slug: string) {
  const result = await db().query("SELECT id FROM public.affiliate_products WHERE slug=$1 AND section='books' LIMIT 1",[slug]);
  if (!result.rows[0]) return {assigned:0,source:"none" as const};
  return autoClassifyAffiliateBookById(String(result.rows[0].id));
}
