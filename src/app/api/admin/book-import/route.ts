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
async function fallbackBookData(isbn: string, titleHint = ""): Promise<Partial<Facts>> {
  const headers = { "User-Agent": "MohandOsmanBookImporter/1.0", "Accept": "application/json" };
  const isbn13 = isbn.length === 10 ? "978" + isbn : isbn;
  try {
    const query = /^[0-9]{10,13}$/.test(isbn) ? "isbn:" + isbn13 : (titleHint ? "intitle:" + titleHint : "");
    const response = query ? await fetch("https://www.googleapis.com/books/v1/volumes?q=" + encodeURIComponent(query), {
      headers, cache: "no-store", signal: AbortSignal.timeout(9000),
    }) : null;
    if (response?.ok) {
      const payload = await response.json() as { items?: Array<{ volumeInfo?: { title?: string; authors?: string[]; description?: string; categories?: string[]; imageLinks?: { thumbnail?: string; smallThumbnail?: string } } }> };
      const info = payload.items?.[0]?.volumeInfo;
      if (info) return {
        title: clean(info.title || "", 250),
        author: clean((info.authors || []).join(", "), 180),
        description: clean(info.description || "", 4000),
        category: clean((info.categories || []).join(", "), 180),
        image: clean(info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || "", 1000),
      };
    }
  } catch { /* Try Open Library below. */ }
  try {
    const endpoint = /^[0-9]{10,13}$/.test(isbn)
      ? "https://openlibrary.org/api/books?bibkeys=ISBN:" + encodeURIComponent(isbn) + "&format=json&jscmd=data"
      : "https://openlibrary.org/search.json?title=" + encodeURIComponent(titleHint) + "&limit=1";
    const response = titleHint || /^[0-9]{10,13}$/.test(isbn) ? await fetch(endpoint, {
      headers, cache: "no-store", signal: AbortSignal.timeout(9000),
    }) : null;
    if (response?.ok) {
      const payload = await response.json() as Record<string, { title?: string; authors?: Array<{ name?: string }>; subjects?: Array<{ name?: string }>; cover?: { large?: string; medium?: string }; notes?: string }> & { docs?: Array<{ title?: string; author_name?: string[]; subject?: string[]; cover_i?: number }> };
      const searchBook = payload.docs?.[0];
      if (searchBook) return { title: clean(searchBook.title || "", 250), author: clean((searchBook.author_name || []).join(", "), 180), category: clean((searchBook.subject || []).slice(0, 5).join(", "), 180), image: searchBook.cover_i ? "https://covers.openlibrary.org/b/id/" + searchBook.cover_i + "-L.jpg" : "" };
      const book = payload["ISBN:" + isbn];
      if (book) return {
        title: clean(book.title || "", 250),
        author: clean((book.authors || []).map((item) => item.name || "").filter(Boolean).join(", "), 180),
        description: clean(typeof book.notes === "string" ? book.notes : "", 4000),
        category: clean((book.subjects || []).slice(0, 5).map((item) => item.name || "").filter(Boolean).join(", "), 180),
        image: clean(book.cover?.large || book.cover?.medium || "", 1000),
      };
    }
  } catch { /* No public catalogue record was available. */ }
  return {};
}

function parseJson(raw: string): Record<string, unknown> {
  const text = raw.replace(/^\s*\x60{3}(?:json)?/i, "").replace(/\x60{3}\s*$/, "").trim();
  const start = text.indexOf("{"); const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("AI response was not valid JSON");
  return JSON.parse(text.slice(start, end + 1));
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { amazonUrl?: string; titleHint?: string };
    const amazonUrl = verifiedAmazonUrl(String(body.amazonUrl || "").trim());
    if (!amazonUrl) return NextResponse.json({ error: "أدخل رابطًا مباشرًا وصحيحًا من أحد متاجر Amazon المدعومة." }, { status: 400 });
    const parsedUrl = new URL(amazonUrl);
    const asin = parsedUrl.pathname.match(/\/(?:dp|gp\/product|product)\/([A-Z0-9]{10})(?:[/?]|$)/i)?.[1] || parsedUrl.searchParams.get("asin") || "";
    if (!/^[A-Z0-9]{10}$/i.test(asin)) return NextResponse.json({ error: "لم أتمكن من استخراج ASIN من الرابط. استخدم رابط صفحة المنتج المباشر." }, { status: 400 });

    let html = "";
    let fetchNote = "";
    try {
      const response = await fetch(amazonUrl, { headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseBookImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" }, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) });
      if (response.ok) html = (await response.text()).slice(0, 1_500_000);
      else fetchNote = "Amazon did not return a readable product page.";
    } catch { fetchNote = "Amazon blocked or did not respond to automatic page reading."; }

    const jsonLd = fromJsonLd(html);
    const amazonFacts: Facts = {
      title: clean(jsonLd.title || meta(html, "og:title") || htmlText(html, /<span[^>]+id=["']productTitle["'][^>]*>([\s\S]*?)<\/span>/i) || htmlText(html, /<title[^>]*>([\s\S]*?)<\/title>/i), 300),
      author: clean(jsonLd.author || meta(html, "author") || htmlText(html, /<a[^>]+class=["'][^"']*contributorNameID[^"']*["'][^>]*>([\s\S]*?)<\/a>/i), 180),
      description: clean(jsonLd.description || meta(html, "og:description") || meta(html, "description"), 4000),
      category: "",
      image: clean(jsonLd.image || meta(html, "og:image"), 1000),
    };
    // Amazon may block server-side requests. Use public bibliographic catalogues as a fallback.
    const titleHint = clean(body.titleHint || "", 180);
    const catalogueFacts = await fallbackBookData(asin, titleHint);
    const facts: Facts = {
      title: amazonFacts.title || catalogueFacts.title || titleHint,
      author: amazonFacts.author || catalogueFacts.author || "",
      description: amazonFacts.description || catalogueFacts.description || "",
      category: catalogueFacts.category || "",
      image: amazonFacts.image || catalogueFacts.image || "",
    };
    if (!amazonFacts.title && catalogueFacts.title) {
      fetchNote = [fetchNote, "Book details were recovered from a public book catalogue because Amazon did not return its product page."].filter(Boolean).join(" ");
    }
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    let generated: Record<string, unknown> = {};
    let aiAvailable = false;
    if (accountId && token && (facts.title || facts.description || facts.author)) {
      try {
        const prompt = `You are a careful English-language KDP book listing editor. Use ONLY the factual source data below. Do not guess the author, subject, features, page count, dimensions, format, or audience. If a field is unknown, return an empty string. Rewrite the description in original, clear English without copying marketing wording verbatim. Return JSON only: {"title":"","author":"","category":"","description":""}.\nSource title: ${facts.title}\nSource author: ${facts.author}\nSource description: ${facts.description}\nMarketplace: ${parsedUrl.hostname}\nASIN: ${asin}`;
        const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prompt, max_tokens: 1100 }), cache: "no-store", signal: AbortSignal.timeout(25000) });
        if (response.ok) {
          const payload = await response.json() as { success?: boolean; result?: { response?: string } };
          if (payload.success && payload.result?.response) { generated = parseJson(payload.result.response); aiAvailable = true; }
          else fetchNote = [fetchNote, "Cloudflare AI did not return generated content."].filter(Boolean).join(" ");
        } else {
          fetchNote = [fetchNote, `Cloudflare AI request failed (HTTP ${response.status}).`].filter(Boolean).join(" ");
        }
      } catch {
        fetchNote = [fetchNote, "Cloudflare AI could not be reached or returned invalid content."].filter(Boolean).join(" ");
      }
    } else if (!accountId || !token) {
      fetchNote = [fetchNote, "Cloudflare AI credentials are not configured for this deployment."].filter(Boolean).join(" ");
    }

    const rawTitle = clean(generated.title, 180) || facts.title;
    // Keep the main book title only; Amazon often appends a subtitle after a colon.
    const title = clean(rawTitle.split(/[:：]/, 1)[0], 180);
    const author = clean(generated.author, 180) || facts.author;
    const category = clean(generated.category, 100) || clean(facts.category, 100);
    const description = clean(generated.description, 5000) || facts.description;
    const seo = await generateProductSeo({ slug: "book-import-preview", title, title_en: title, description, description_en: description, category, product_type: "book", brand_slug: "mohand-osman", keywords: [] });
    return NextResponse.json({ asin: asin.toUpperCase(), marketplace: parsedUrl.hostname, amazonUrl, title, author, category, description, image: facts.image, seo, aiAvailable, fetchNote, fieldsFound: { title: Boolean(facts.title), author: Boolean(facts.author), description: Boolean(facts.description), image: Boolean(facts.image) } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر تحليل رابط أمازون.";
    return NextResponse.json({ error: message.slice(0, 240) }, { status: 500 });
  }
}
