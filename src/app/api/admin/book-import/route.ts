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
  for (const tag of html.match(/<meta\\b[^>]*>/gi) || []) {
    const name = tag.match(/(?:property|name)\\s*=\\s*["']([^"']+)["']/i)?.[1];
    if (name?.toLowerCase() !== key.toLowerCase()) continue;
    const content = tag.match(/content\\s*=\\s*["']([^"']*)["']/i)?.[1];
    if (content) return decode(content).trim();
  }
  return "";
}
function fromJsonLd(html: string): Partial<Facts> {
  const scripts = [...html.matchAll(/<script[^>]+type=[\"']application\/ld\+json[\"'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const script of scripts) {
    try {
      const parsed = JSON.parse(script[1]);
      const entries = Array.isArray(parsed) ? parsed : [parsed];
      for (const entry of entries) {
        const item = entry?.["@graph"] ? entry["@graph"] : [entry];
        for (const node of (Array.isArray(item) ? item : [item])) {
          if (!node || typeof node !== "object") continue;
          const authorValues: unknown[] = Array.isArray(node.author) ? node.author : [node.author];
          const author = authorValues.map((value) => {
            if (typeof value === "string") return value;
            if (value && typeof value === "object" && "name" in value) return String(value.name || "");
            return "";
          }).filter(Boolean).join(", ");
          const image = Array.isArray(node.image) ? node.image[0] : node.image;
          const description = typeof node.description === "string" ? node.description : "";
          const title = typeof node.name === "string" ? node.name : "";
          if (title || author || description) return { title, author: typeof author === "string" ? author : "", description, image: typeof image === "string" ? image : image?.url || "" };
        }
      }
    } catch { /* Ignore malformed page JSON-LD. */ }
  }
  return {};
}
function clean(value: unknown, max: number) { return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
function parseJson(raw: string): Record<string, unknown> {
  const text = raw.replace(/^\s*\x60{3}(?:json)?/i, "").replace(/\x60{3}\s*$/, "").trim();
  const start = text.indexOf("{"); const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("AI response was not valid JSON");
  return JSON.parse(text.slice(start, end + 1));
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
      const response = await fetch(amazonUrl, { headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseBookImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" }, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) });
      if (response.ok) html = (await response.text()).slice(0, 1_500_000);
      else fetchNote = "Amazon did not return a readable product page.";
    } catch { fetchNote = "Amazon blocked or did not respond to automatic page reading."; }

    const jsonLd = fromJsonLd(html);
    const facts: Facts = {
      title: clean(jsonLd.title || meta(html, "og:title") || meta(html, "title"), 300),
      author: clean(jsonLd.author || meta(html, "author"), 180),
      description: clean(jsonLd.description || meta(html, "og:description") || meta(html, "description"), 4000),
      category: "",
      image: clean(jsonLd.image || meta(html, "og:image"), 1000),
    };
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    let generated: Record<string, unknown> = {};
    let aiAvailable = false;
    if (accountId && token && (facts.title || facts.description || facts.author)) {
      const prompt = `You are a careful English-language KDP book listing editor. Use ONLY the factual source data below. Do not guess the author, subject, features, page count, dimensions, format, or audience. If a field is unknown, return an empty string. Rewrite the description in original, clear English without copying marketing wording verbatim. Return JSON only: {\"title\":\"\",\"author\":\"\",\"category\":\"\",\"description\":\"\"}.\nSource title: ${facts.title}\nSource author: ${facts.author}\nSource description: ${facts.description}\nMarketplace: ${parsedUrl.hostname}\nASIN: ${asin}`;
      const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prompt, max_tokens: 1100 }), cache: "no-store", signal: AbortSignal.timeout(25000) });
      if (response.ok) {
        const payload = await response.json() as { success?: boolean; result?: { response?: string } };
        if (payload.success && payload.result?.response) { generated = parseJson(payload.result.response); aiAvailable = true; }
      }
    }

    const title = clean(generated.title, 180) || facts.title;
    const author = clean(generated.author, 180) || facts.author;
    const category = clean(generated.category, 100);
    const description = clean(generated.description, 5000) || facts.description;
    const seo = await generateProductSeo({ slug: "book-import-preview", title, title_en: title, description, description_en: description, category, product_type: "book", brand_slug: "mohand-osman", keywords: [] });
    return NextResponse.json({ asin: asin.toUpperCase(), marketplace: parsedUrl.hostname, amazonUrl, title, author, category, description, image: facts.image, seo, aiAvailable, fetchNote, fieldsFound: { title: Boolean(facts.title), author: Boolean(facts.author), description: Boolean(facts.description), image: Boolean(facts.image) } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر تحليل رابط أمازون.";
    return NextResponse.json({ error: message.slice(0, 240) }, { status: 500 });
  }
}
