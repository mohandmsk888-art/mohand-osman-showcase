import type { ProductSeoMetadata } from "@/lib/products";

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

type SeoInput = {
  slug: string;
  title: string;
  title_en: string | null;
  description: string;
  description_en: string | null;
  category: string;
  product_type: "book" | "tshirt";
  brand_slug: string;
  keywords: string[];
};

function isLikelyKeyboardNoise(value: string): boolean {
  const token = value.trim();
  if (!/^[a-z]+$/i.test(token) || token.length < 8) return false;
  const lower = token.toLowerCase();
  const vowelCount = (lower.match(/[aeiouy]/g) || []).length;
  return vowelCount / lower.length <= 0.12;
}

function cleanSourceString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").split(" ")
    .filter(token => !isLikelyKeyboardNoise(token.replace(/^[^a-z]+|[^a-z]+$/gi, "")))
    .join(" ").slice(0, max);
}

function cleanString(value: unknown, max: number): string {
  return cleanSourceString(value, max);
}

function cleanKeywords(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === "string").map(item => cleanSourceString(item, 80)).filter(Boolean))).slice(0, 15);
}

function words(value: string): string[] {
  return value.toLocaleLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
}

function uniqueTerms(value: string): string[] {
  return Array.from(new Set(words(value))).filter(word => !["the", "and", "for", "with", "from", "this", "that", "your", "you", "من", "في", "على", "الى", "إلى", "عن", "مع", "هذا", "هذه", "وهو", "وهي"].includes(word));
}

function localSeo(input: SeoInput): ProductSeoMetadata {
  const arTitle = cleanString(input.title, 150) || cleanString(input.title_en, 150) || input.slug;
  const enTitle = cleanString(input.title_en, 150) || cleanString(input.title, 150) || input.slug;
  const arDescription = cleanString(input.description, 190);
  const enDescription = cleanString(input.description_en, 190);
  const categoryAr = cleanString(input.category, 60);
  const productAr = input.product_type === "book" ? "كتاب" : "تيشيرت";
  const arKeywords = cleanKeywords([
    arTitle,
    categoryAr,
    productAr,
    ...uniqueTerms(arTitle + " " + arDescription + " " + categoryAr),
  ]);
  const enKeywords = cleanKeywords([
    enTitle,
    input.product_type === "book" ? "book" : "t-shirt",
    ...uniqueTerms(enTitle + " " + enDescription),
  ]);
  const arMeta = [arTitle, arDescription, categoryAr ? "ضمن فئة " + categoryAr : ""].filter(Boolean).join(" — ").slice(0, 160);
  const enMeta = [enTitle, enDescription, categoryAr ? categoryAr : ""].filter(Boolean).join(" — ").slice(0, 160);
  return {
    ar: {
      title: arTitle.slice(0, 180),
      description: arMeta || arTitle,
      keywords: arKeywords.slice(0, 10),
      imageAlt: input.product_type === "book" ? "غلاف " + arTitle : "صورة " + arTitle,
    },
    en: {
      title: enTitle.slice(0, 180),
      description: enMeta || enTitle,
      keywords: enKeywords.slice(0, 10),
      imageAlt: input.product_type === "book" ? "Cover of " + enTitle : enTitle + " product image",
    },
    suggestedSlug: input.slug,
    generatedAt: new Date().toISOString(),
    model: "rule-based-free",
  };
}

function parseModelResult(raw: string, input: SeoInput): ProductSeoMetadata | null {
  const normalized = raw.replace(/^\u0060\u0060\u0060(?:json)?\s*/i, "").replace(/\s*\u0060\u0060\u0060$/, "").trim();
  const parsed = JSON.parse(normalized) as Record<string, unknown>;
  const ar = parsed.ar && typeof parsed.ar === "object" ? parsed.ar as Record<string, unknown> : {};
  const en = parsed.en && typeof parsed.en === "object" ? parsed.en as Record<string, unknown> : {};
  const result: ProductSeoMetadata = {
    ar: {
      title: cleanString(ar.title, 180),
      description: cleanString(ar.description, 320),
      keywords: cleanKeywords(ar.keywords),
      imageAlt: cleanString(ar.imageAlt, 240),
    },
    en: {
      title: cleanString(en.title, 180),
      description: cleanString(en.description, 320),
      keywords: cleanKeywords(en.keywords),
      imageAlt: cleanString(en.imageAlt, 240),
    },
    suggestedSlug: cleanString(parsed.suggestedSlug, 90).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || input.slug,
    generatedAt: new Date().toISOString(),
    model: "cloudflare-workers-ai:" + MODEL,
  };
  if (!result.ar.title || !result.ar.description || !result.en.title || !result.en.description) return null;
  return result;
}

async function generateWithCloudflare(input: SeoInput): Promise<ProductSeoMetadata | null> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) return null;

  const prompt = `You are an international ecommerce SEO editor. Use only the product facts below. Create concise accurate metadata in Arabic and English for searchers in Egypt, Gulf countries, USA, Canada, UK and Europe. Do not invent features, specifications, page counts, dimensions, materials or availability. Do not claim to have viewed the image. Do not change the existing URL.

Product type: ${input.product_type}
Brand: ${input.brand_slug}
Arabic title: ${input.title}
English title: ${input.title_en || ""}
Arabic description: ${input.description}
English description: ${input.description_en || ""}
Category: ${input.category}
Do not use any previously saved keywords. Ignore accidental keyboard tests, random letter strings, placeholders, and text that is not a meaningful product fact. Derive every keyword only from the product title, category, and cleaned descriptions.

Return only JSON in this shape:
{"ar":{"title":"...","description":"...","keywords":["..."],"imageAlt":"..."},"en":{"title":"...","description":"...","keywords":["..."],"imageAlt":"..."},"suggestedSlug":"short-english-slug"}`;

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${MODEL}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, max_tokens: 1300 }),
    cache: "no-store",
    signal: AbortSignal.timeout(25000),
  });
  const rawBody = await response.text();
  if (!response.ok) return null;
  let payload: { success?: boolean; result?: { response?: string } };
  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    return null;
  }
  if (!payload.success || typeof payload.result?.response !== "string") return null;
  try {
    return parseModelResult(payload.result.response, input);
  } catch {
    return null;
  }
}

export async function generateProductSeo(input: SeoInput): Promise<ProductSeoMetadata> {
  const safeInput: SeoInput = {
    ...input,
    title: cleanSourceString(input.title, 500),
    title_en: cleanSourceString(input.title_en, 500) || null,
    description: cleanSourceString(input.description, 5000),
    description_en: cleanSourceString(input.description_en, 5000) || null,
    category: cleanSourceString(input.category, 120),
    keywords: [],
  };
  try {
    const generated = await generateWithCloudflare(safeInput);
    if (generated) return generated;
  } catch {
    // Free AI is optional; use the local generator instead of blocking product management.
  }
  return localSeo(safeInput);
}
