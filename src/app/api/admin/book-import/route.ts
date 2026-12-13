import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { verifiedAmazonUrl } from "@/lib/products";
import { generateProductSeo } from "@/lib/seo-generator";

export const runtime = "nodejs";
export const maxDuration = 60;

type Facts = { title: string; author: string; description: string; category: string; image: string };

function decode(value: string) {
  return value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16))).replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}
function meta(html: string, key: string) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const name = tag.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1];
    if (name?.toLowerCase() !== key.toLowerCase()) continue;
    const content = tag.match(/content\s*=\s*["']([^"']*)["']/i)?.[1];
    if (content) return decode(content).trim();
  }
  return "";
}
function fromJsonLd(html: string): Partial<Facts> {
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const script of scripts) {
    try {
      const parsed: unknown = JSON.parse(script[1]);
      const entries: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
      for (const entry of entries) {
        if (!entry || typeof entry !== "object") continue;
        const record = entry as Record<string, unknown>;
        const graph = record["@graph"];
        const nodes: unknown[] = Array.isArray(graph) ? graph : [entry];
        for (const value of nodes) {
          if (!value || typeof value !== "object") continue;
          const node = value as Record<string, unknown>;
          const rawTypes = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
          const types = rawTypes.filter((item): item is string => typeof item === "string");
          if (!types.some(type => /(?:^|\/)Book$/i.test(type))) continue;
          const authors: unknown[] = Array.isArray(node.author) ? node.author : [node.author];
          const author = authors.map((item) => {
            if (typeof item === "string") return item;
            if (item && typeof item === "object" && "name" in item) return String((item as { name?: unknown }).name || "");
            return "";
          }).filter(Boolean).join(", ");
          const imageValue = Array.isArray(node.image) ? node.image[0] : node.image;
          const image = typeof imageValue === "string" ? imageValue :
            imageValue && typeof imageValue === "object" && "url" in imageValue ? String((imageValue as { url?: unknown }).url || "") : "";
          const description = typeof node.description === "string" ? node.description : "";
          const title = typeof node.name === "string" ? node.name : "";
          if (title || author || description || image) return { title, author, description, image };
        }
      }
    } catch { /* Ignore malformed page JSON-LD. */ }
  }
  return {};
}
function htmlText(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1] ? decode(match[1].replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim() : "";
}
function clean(value: unknown, max: number) { return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
function classifyAmazonProduct(url: URL, facts: Facts): "book" | "not_book" | "unverified" {
  const pathLabel = decodeURIComponent(url.pathname).replace(/[-_]+/g, " ");
  const explicitBookTerms = /\b(book|paperback|hardcover|kindle|ebook|e book|novel|workbook|journal|coloring|colouring|textbook|guide|memoir|biography)\b/i.test(pathLabel);
  const explicitNonBookTerms = /\b(guitar|strings?|nanoweb|acoustic|electric|instrument|headphones?|laptop|keyboard|mouse|camera|smartphone|phone case|charger|speaker|watch|shoes?|sneakers?|shirt|clothing|toy|game controller)\b/i.test(pathLabel);
  const title = facts.title.toLowerCase();
  const category = facts.category.toLowerCase();
  const nonBookCategory = /musical instruments|electronics|computers|cell phones|clothing|shoes|home improvement|sports & outdoors|toys & games|automotive|office products/i.test(category);
  const bookCategory = /books|literature|fiction|nonfiction|non-fiction|textbooks|children.?s books/i.test(category);
  if (nonBookCategory || (explicitNonBookTerms && !explicitBookTerms)) return "not_book";
  if (bookCategory || (facts.title && !nonBookCategory) || explicitBookTerms) return "book";
  if (title && !/^(amazon|online shopping)/i.test(title)) return "book";
  return "unverified";
}

function usableBookTitle(value: unknown): string {
  let title = clean(value, 300);
  title = title.replace(/^Amazon(?:\.com)?\s*[:|–—-]\s*/i, "").replace(/\s*[:|–—-]\s*Amazon(?:\.com)?$/i, "").trim();
  if (!title || /^(?:amazon(?:\.com)?|online shopping(?: for electronics.*)?)$/i.test(title)) return "";
  // Strip only unmistakable SEO/format suffixes; preserve legitimate colon titles.
  const marketingSuffix = /^(?:coloring|colouring|activity|workbook|work book|journal|planner|notebook|guide book|book for|the ultimate|a complete|super cute|cute and|cute &|for adults|for teens|for kids|for children|with over|featuring|includes)\b/i;
  const colon = title.indexOf(":");
  if (colon > 1 && marketingSuffix.test(title.slice(colon + 1).trim())) title = title.slice(0, colon).trim();
  return title;
}

async function verifiedImageUrl(value: string): Promise<string> {
  const url = clean(value, 1000);
  if (!/^https:\/\//i.test(url)) return "";
  try {
    const response = await fetch(url, { method: "HEAD", redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(6000) });
    const type = response.headers.get("content-type") || "";
    if (response.ok && type.toLowerCase().startsWith("image/")) return url;
  } catch { /* Some image hosts do not support HEAD; try a small ranged GET. */ }
  try {
    const response = await fetch(url, { headers: { Range: "bytes=0-0" }, redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(6000) });
    const type = response.headers.get("content-type") || "";
    if (response.ok && type.toLowerCase().startsWith("image/")) return url;
  } catch { /* Do not save an image URL that could not be verified. */ }
  return "";
}
function isValidIsbn(value: string): boolean {
  if (/^\d{13}$/.test(value)) {
    const sum = [...value.slice(0, 12)].reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
    return (10 - (sum % 10)) % 10 === Number(value[12]);
  }
  if (/^\d{9}[0-9X]$/.test(value)) {
    const sum = [...value].reduce((total, digit, index) => total + (digit.toUpperCase() === "X" ? 10 : Number(digit)) * (10 - index), 0);
    return sum % 11 === 0;
  }
  return false;
}

function extractIsbn(html: string): string {
  const candidates = [
    ...html.matchAll(/(?:ISBN(?:-1[03])?|isbn)\s*(?:[:：]|&nbsp;|\s)*([0-9X-]{10,20})/gi),
    ...html.matchAll(/["']isbn["']\s*:\s*["']([0-9X-]{10,20})["']/gi),
    ...html.matchAll(/itemprop=["']isbn["'][^>]*content=["']([0-9X-]{10,20})["']/gi),
    ...html.matchAll(/\b(97[89][0-9-]{10,17})\b/g),
  ].map(match => (match[1] || "").replace(/-/g, "").toUpperCase());
  return candidates.find(isValidIsbn) || "";
}

function isbn13From10(isbn: string): string {
  if (!/^\d{9}[\dX]$/i.test(isbn)) return "";
  const stem = "978" + isbn.slice(0, 9);
  const sum = [...stem].reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return stem + String((10 - (sum % 10)) % 10);
}

async function fallbackBookData(isbn: string): Promise<Partial<Facts>> {
  if (!/^[0-9]{9}[0-9X]$/i.test(isbn) && !/^[0-9]{13}$/.test(isbn)) return {};
  const headers = { "User-Agent": "MohandOsmanBookImporter/1.2", "Accept": "application/json" };
  const isbnCandidates = Array.from(new Set([isbn, isbn.length === 10 ? isbn13From10(isbn) : isbn].filter(Boolean)));
  const merged: Partial<Facts> = {};

  // Query every catalogue independently. A title-only hit must never stop
  // lookup of the author or other bibliographic fields.
  for (const candidate of isbnCandidates) {
    const tasks = await Promise.allSettled([
      (async () => {
        const endpoint = "https://openlibrary.org/api/books?bibkeys=" + encodeURIComponent("ISBN:" + candidate) + "&format=json&jscmd=data";
        const response = await fetch(endpoint, { headers, cache: "no-store", signal: AbortSignal.timeout(9000) });
        if (!response.ok) return;
        const payload = await response.json() as Record<string, { title?: string; authors?: Array<{ name?: string }>; subjects?: Array<{ name?: string }>; cover?: { large?: string; medium?: string; small?: string } }>;
        const edition = payload["ISBN:" + candidate];
        if (!edition) return;
        if (!merged.title && edition.title) merged.title = clean(edition.title, 250);
        if (!merged.author && edition.authors?.length) merged.author = clean(edition.authors.map(person => person.name || "").filter(Boolean).join(", "), 180);
        if (!merged.category && edition.subjects?.length) merged.category = clean(edition.subjects.slice(0, 5).map(subject => subject.name || "").filter(Boolean).join(", "), 180);
        if (!merged.image && edition.cover) merged.image = clean(edition.cover.large || edition.cover.medium || edition.cover.small || "", 1000);
      })(),
      (async () => {
        const response = await fetch("https://www.googleapis.com/books/v1/volumes?q=" + encodeURIComponent("isbn:" + candidate), { headers, cache: "no-store", signal: AbortSignal.timeout(9000) });
        if (!response.ok) return;
        const payload = await response.json() as { items?: Array<{ volumeInfo?: { title?: string; authors?: string[]; description?: string; categories?: string[]; imageLinks?: { thumbnail?: string; smallThumbnail?: string }; industryIdentifiers?: Array<{ identifier?: string }> } }> };
        const info = payload.items?.map(item => item.volumeInfo).find(Boolean);
        if (!info) return;
        const identifiers = (info.industryIdentifiers || []).map(item => (item.identifier || "").replace(/[-\s]/g, "").toUpperCase());
        if (identifiers.length && !identifiers.includes(candidate.toUpperCase()) && !(candidate.length === 10 && identifiers.includes(isbn13From10(candidate)))) return;
        if (!merged.title && info.title) merged.title = clean(info.title, 250);
        if (!merged.author && info.authors?.length) merged.author = clean(info.authors.join(", "), 180);
        if (!merged.description && info.description) merged.description = clean(info.description, 4000);
        if (!merged.category && info.categories?.length) merged.category = clean(info.categories.join(", "), 180);
        if (!merged.image && info.imageLinks) merged.image = clean((info.imageLinks.thumbnail || info.imageLinks.smallThumbnail || "").replace(/^http:/i, "https:"), 1000);
      })(),
      (async () => {
        const endpoint = "https://openlibrary.org/search.json?isbn=" + encodeURIComponent(candidate) + "&fields=title,author_name,subject,cover_i,isbn&limit=5";
        const response = await fetch(endpoint, { headers, cache: "no-store", signal: AbortSignal.timeout(9000) });
        if (!response.ok) return;
        const payload = await response.json() as { docs?: Array<{ title?: string; author_name?: string[]; subject?: string[]; cover_i?: number; isbn?: string[] }> };
        const book = payload.docs?.find(doc => !doc.isbn?.length || doc.isbn.some(id => id.replace(/[-\s]/g, "").toUpperCase() === candidate.toUpperCase()));
        if (!book) return;
        if (!merged.title && book.title) merged.title = clean(book.title, 250);
        if (!merged.author && book.author_name?.length) merged.author = clean(book.author_name.join(", "), 180);
        if (!merged.category && book.subject?.length) merged.category = clean(book.subject.slice(0, 5).join(", "), 180);
        if (!merged.image && book.cover_i) merged.image = "https://covers.openlibrary.org/b/id/" + book.cover_i + "-L.jpg";
      })(),
    ]);
    for (const task of tasks) if (task.status === "rejected") console.warn("[book-import] catalogue lookup failed:", task.reason);
    if (merged.title && merged.author && merged.category && merged.image) break;
  }
  return merged;
}

function parseJson(raw: string): Record<string, unknown> {
  const text = raw.replace(/\x60{3}(?:json)?/gi, "").trim();
  // Models sometimes add prose or a second JSON block after the requested object.
  // Parse the first complete JSON object instead of greedily joining first/last braces.
  for (let start = text.indexOf("{"); start >= 0; start = text.indexOf("{", start + 1)) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = start; index < text.length; index++) {
      const char = text[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === "{") depth++;
      else if (char === "}") {
        depth--;
        if (depth === 0) {
          try {
            const parsed: unknown = JSON.parse(text.slice(start, index + 1));
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
          } catch { /* Try the next object in the model response. */ }
          break;
        }
      }
    }
  }
  throw new Error("AI response did not contain a valid JSON object");
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { amazonUrl?: string };
    const amazonUrl = verifiedAmazonUrl(String(body.amazonUrl || "").trim());
    if (!amazonUrl) return NextResponse.json({ error: "أدخل رابطًا مباشرًا وصحيحًا من أحد متاجر Amazon المدعومة." }, { status: 400 });
    const parsedUrl = new URL(amazonUrl);
    const asin = parsedUrl.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i)?.[1] || parsedUrl.searchParams.get("asin") || "";
    if (!/^[A-Z0-9]{10}$/i.test(asin)) return NextResponse.json({ error: "لم أتمكن من استخراج ASIN من الرابط. استخدم رابط صفحة المنتج المباشر." }, { status: 400 });

    let html = "";
    let fetchNote = "";
    try {
      const response = await fetch(amazonUrl, { headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseBookImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" }, redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(15000) });
      if (response.ok) html = (await response.text()).slice(0, 1_500_000);
      else fetchNote = "Amazon did not return a readable product page.";
    } catch { fetchNote = "Amazon blocked or did not respond to automatic page reading."; }

    const jsonLd = fromJsonLd(html);
    const amazonFacts: Facts = {
      // Do not use og:title: Amazon frequently turns it into a keyword-heavy SEO heading.
      title: usableBookTitle(jsonLd.title || htmlText(html, /<span[^>]+id=["']productTitle["'][^>]*>([\s\S]*?)<\/span>/i)),
      author: clean(jsonLd.author || meta(html, "author") || htmlText(html, /<a[^>]+class=["'][^"']*contributorNameID[^"']*["'][^>]*>([\s\S]*?)<\/a>/i), 180),
      description: clean(jsonLd.description || meta(html, "og:description") || meta(html, "description"), 4000),
      category: "",
      image: clean(jsonLd.image || meta(html, "og:image"), 1000),
    };
    // Amazon may block server-side requests. Use public bibliographic catalogues as a fallback.
    const pageIsbn = extractIsbn(html);
    const catalogueFacts = pageIsbn ? await fallbackBookData(pageIsbn) : {};
    const facts: Facts = {
      // Prefer a bibliographic catalogue's actual title field over Amazon's SEO heading,
      // which often concatenates the title, subtitle, and keyword-rich parenthetical text.
      title: usableBookTitle(catalogueFacts.title) || usableBookTitle(jsonLd.title) || usableBookTitle(htmlText(html, /<span[^>]+id=["']productTitle["'][^>]*>([\s\S]*?)<\/span>/i)) || "",
      author: catalogueFacts.author || amazonFacts.author || "",
      description: amazonFacts.description || catalogueFacts.description || "",
      category: catalogueFacts.category || "",
      image: amazonFacts.image || catalogueFacts.image || `https://m.media-amazon.com/images/P/${asin}.01._SCLZZZZZZZ_.jpg`,
    };
    if (!amazonFacts.title && catalogueFacts.title) {
      fetchNote = [fetchNote, "Book details were recovered from a public book catalogue because Amazon did not return its product page."].filter(Boolean).join(" ");
    }
    const classificationFacts: Facts = { ...facts, category: facts.category || "" };
    const productType = classifyAmazonProduct(parsedUrl, classificationFacts);
    if (productType !== "book") {
      return NextResponse.json({
        asin: asin.toUpperCase(),
        marketplace: parsedUrl.hostname,
        sourceAmazonUrl: amazonUrl,
        productType,
        classificationReason: productType === "not_book"
          ? "This Amazon URL appears to identify a non-book product."
          : "Amazon did not provide enough verifiable information to confirm that this product is a book.",
        title: "",
        author: "",
        category: "",
        description: "",
        image: "",
        aiAvailable: false,
        fetchNote,
        fieldsFound: { title: false, author: false, description: false, image: false },
      });
    }
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    let generated: Record<string, unknown> = {};
    let aiAvailable = false;
    if (accountId && token && (facts.title || facts.description || facts.author)) {
      try {
        const prompt = `You are an expert bilingual English-Arabic book listing editor. Preserve the verified English main title exactly as supplied; do not append the subtitle or marketing keywords. Translate the title naturally into Modern Standard Arabic for the Arabic title field. Use the supplied author, category, and source description. Never invent an author, plot event, feature, page count, dimension, format, or audience. Rewrite the source description in original, clear English without copying its wording, then translate that rewritten description into fluent Modern Standard Arabic. If the source description is empty, write concise high-level descriptions only when you can confidently identify this well-known work; do not invent specifics. If uncertain, return empty descriptions. Aim for 90-140 words per language when facts permit. Return one valid JSON object only, with double-quoted keys and string values, no markdown or prose: {"title_ar":"","description_en":"","description_ar":""}.\nVerified English main title: ${facts.title}\nSource author: ${facts.author}\nSource description: ${facts.description}\nMarketplace: ${parsedUrl.hostname}\nASIN: ${asin}`;
        const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prompt, max_tokens: 1800, response_format: { type: "json_object" } }), cache: "no-store", signal: AbortSignal.timeout(25000) });
        const rawBody = await response.text();
        let payload: { success?: boolean; result?: { response?: string }; errors?: Array<{ code?: number; message?: string }>; message?: string };
        try {
          payload = JSON.parse(rawBody) as typeof payload;
        } catch {
          const contentType = response.headers.get("content-type") || "unknown content type";
          throw new Error(`Cloudflare returned invalid JSON (HTTP ${response.status}, ${clean(contentType, 80)}): ${clean(rawBody, 180)}`);
        }
        if (response.ok) {
          if (payload.success && payload.result?.response) { generated = parseJson(payload.result.response); aiAvailable = true; }
          else fetchNote = [fetchNote, "Cloudflare AI did not return generated content."].filter(Boolean).join(" ");
        } else {
          const firstError = payload.errors?.[0];
          const detail = firstError?.message ? ` Cloudflare: ${String(firstError.code || "error")} ${clean(firstError.message, 180)}` :
            payload.message ? ` Cloudflare: ${clean(payload.message, 180)}` : "";
          fetchNote = [fetchNote, `Cloudflare AI request failed (HTTP ${response.status}).${detail}`].filter(Boolean).join(" ");
        }
      } catch (error) {
        // Keep provider/parser diagnostics in server logs; the review form should remain usable.
        console.error("[book-import] Cloudflare AI generation failed:", error);
        fetchNote = [fetchNote, "Cloudflare AI could not return valid structured content. The extracted book data and cover are preserved; you can complete the fields manually and save the draft."].filter(Boolean).join(" ");
      }
    } else if (!accountId || !token) {
      fetchNote = [fetchNote, "Cloudflare AI credentials are not configured for this deployment."].filter(Boolean).join(" ");
    }

    // The title is bibliographic source data, not AI-generated copy. Keep it unchanged
    // so the model cannot append subtitles, sales keywords, or invented wording.
    const title = clean(facts.title, 180);
    const author = facts.author;
    const category = clean(facts.category, 100);
    const titleAr = clean(generated.title_ar, 180);
    const aiDescriptionEn = clean(generated.description_en, 5000);
    const descriptionEn = aiDescriptionEn || facts.description;
    const descriptionAr = clean(generated.description_ar, 5000);
    // Arabic title and description are optional. Only report AI success when it actually
    // generated the English description; a catalogue fallback is source data, not AI output.
    aiAvailable = Boolean(aiDescriptionEn);
    const missingContentFields = [
      !descriptionEn ? "English description" : "",
    ].filter(Boolean);
    if (missingContentFields.length) {
      fetchNote = [fetchNote, "Automatic content is incomplete: " + missingContentFields.join(", ") + ". Enter the missing English description manually; the Arabic title and description are optional."].filter(Boolean).join(" ");
    }
    const seo = await generateProductSeo({
      slug: title ? "book-import-preview" : "",
      title: titleAr || title,
      title_en: title,
      description: descriptionAr || descriptionEn,
      description_en: descriptionEn,
      category,
      product_type: "book",
      brand_slug: "mohand-osman",
      keywords: [],
      author,
    });
    return NextResponse.json({
      asin: asin.toUpperCase(), isbn: pageIsbn, marketplace: parsedUrl.hostname, sourceAmazonUrl: amazonUrl,
      productType: "book", classificationReason: "", title, titleAr, author, category,
      description: descriptionEn, descriptionAr, image: await verifiedImageUrl(facts.image),
      seo, aiAvailable, fetchNote,
      fieldsFound: { title: Boolean(facts.title), author: Boolean(facts.author), description: Boolean(descriptionEn), image: Boolean(facts.image) },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر تحليل رابط أمازون.";
    return NextResponse.json({ error: message.slice(0, 240) }, { status: 500 });
  }
}
