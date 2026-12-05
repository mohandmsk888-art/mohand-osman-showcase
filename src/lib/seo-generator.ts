import type { ProductSeoMetadata } from "@/lib/products";
import { headers } from "next/headers";

const MODEL = "nvidia/nemotron-3.5-lightning-free";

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

function cleanString(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanKeywords(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === "string").map(item => item.trim()).filter(Boolean))).slice(0, 15);
}

export async function generateProductSeo(input: SeoInput): Promise<ProductSeoMetadata> {
  const requestHeaders = await headers();
  const token = process.env.AI_GATEWAY_API_KEY || requestHeaders.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) throw new Error("لم يتوفر اتصال Vercel الآمن بالذكاء الاصطناعي. تحقق من إعداد OIDC في Vercel ثم أعد المحاولة.");

  const prompt = `You are an expert international ecommerce SEO editor. Create accurate, search-friendly metadata for this product for Arabic-speaking and English-speaking shoppers in Egypt, the Gulf, the US, Canada, the UK and Europe.

PRODUCT FACTS (treat as the only source of truth):
Product type: ${input.product_type}
Brand: ${input.brand_slug}
Arabic title: ${input.title}
English title: ${input.title_en || ""}
Arabic description: ${input.description}
English description: ${input.description_en || ""}
Category: ${input.category}
Existing keywords: ${input.keywords.join(", ")}

Return ONLY valid JSON with this exact shape:
{
 "ar":{"title":"SEO title in Arabic, concise and natural","description":"Meta description in Arabic, compelling and factual, about 140-160 characters","keywords":["5 to 10 Arabic search phrases"],"imageAlt":"Accurate Arabic alt text for the product image based only on product facts"},
 "en":{"title":"SEO title in English, concise and natural","description":"Meta description in English, compelling and factual, about 140-160 characters","keywords":["5 to 10 English search phrases"],"imageAlt":"Accurate English alt text for the product image based only on product facts"},
 "suggestedSlug":"short lowercase English words separated by hyphens"
}
Rules: Do not invent features, page counts, dimensions, materials, contents, guarantees, or availability. Do not keyword-stuff. Keep the title readable and distinct. Use the existing product title and category naturally. Do not include Amazon brand claims or imply endorsement. The suggested slug is only a recommendation and must not replace the existing URL. Do not claim you visually inspected the image; write alt text from the supplied facts only. `;

  const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: "Return only valid JSON. Follow the requested schema exactly." },
        { role: "user", content: prompt },
      ],
      temperature: 0.35,
      max_tokens: 1600,
      response_format: { type: "json_object" },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 401) throw new Error("تعذر التحقق من اتصال Vercel AI Gateway (401).");
    if (response.status === 403) {
      let gatewayReason = "";
      try {
        const parsedError = JSON.parse(detail) as { error?: { message?: unknown; type?: unknown; code?: unknown }; message?: unknown; type?: unknown; code?: unknown };
        const errorObject = parsedError.error && typeof parsedError.error === "object" ? parsedError.error : parsedError;
        const message = typeof errorObject.message === "string" ? errorObject.message : "";
        const type = typeof errorObject.type === "string" ? errorObject.type : "";
        const code = typeof errorObject.code === "string" ? errorObject.code : "";
        gatewayReason = [code, type, message].filter(Boolean).join(" — ").slice(0, 500);
      } catch {
        gatewayReason = detail.replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 300);
      }
      throw new Error(`رفض AI Gateway الطلب (403).${gatewayReason ? ` سبب Vercel: ${gatewayReason}.` : ""} لم يتم استخدام أي نموذج مدفوع.`);
    }
    if (response.status === 429) throw new Error("وصل النموذج المجاني إلى حد الطلبات المؤقت. انتظر قليلاً ثم أعد المحاولة.");
    if (response.status === 402) throw new Error("النموذج المجاني غير متاح حالياً بسبب قيود الرصيد أو الحساب. لم يتم التحويل إلى نموذج مدفوع.");
    throw new Error(`فشل طلب الذكاء الاصطناعي (${response.status}). ${detail.slice(0, 180)}`);
  }

  const payload = await response.json() as { choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }> };
  const raw = payload.choices?.[0]?.message?.content;
  const text = typeof raw === "string" ? raw : Array.isArray(raw) ? raw.map(part => part.text || "").join("") : "";
  if (!text) throw new Error("لم يُرجع النموذج نتيجة SEO قابلة للقراءة.");

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")) as Record<string, unknown>;
  } catch {
    throw new Error("لم تكن نتيجة النموذج بصيغة JSON صحيحة. أعد المحاولة.");
  }

  const ar = (parsed.ar && typeof parsed.ar === "object" ? parsed.ar : {}) as Record<string, unknown>;
  const en = (parsed.en && typeof parsed.en === "object" ? parsed.en : {}) as Record<string, unknown>;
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
    suggestedSlug: cleanString(parsed.suggestedSlug, 90).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, ""),
    generatedAt: new Date().toISOString(),
    model: MODEL,
  };

  if (!result.ar.title || !result.ar.description || !result.en.title || !result.en.description) {
    throw new Error("النتيجة ناقصة؛ لم يتم حفظ بيانات SEO.");
  }
  return result;
}
