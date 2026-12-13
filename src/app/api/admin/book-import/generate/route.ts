import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { generateLocalProductSeo, generateProductSeo } from "@/lib/seo-generator";

export const runtime = "nodejs";
export const maxDuration = 60;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\\s+/g, " ").trim().slice(0, max) : "";
}

function parseObject(raw: string): Record<string, unknown> {
  const text = raw.replace(/`{3}(?:json)?/gi, "").trim();
  for (let start = text.indexOf("{"); start >= 0; start = text.indexOf("{", start + 1)) {
    let depth = 0, inString = false, escaped = false;
    for (let index = start; index < text.length; index++) {
      const char = text[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === "{") depth++;
      else if (char === "}" && --depth === 0) {
        try {
          const value: unknown = JSON.parse(text.slice(start, index + 1));
          if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
        } catch { /* Try another JSON object. */ }
        break;
      }
    }
  }
  throw new Error("Invalid structured AI response");
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const title = clean(body.title, 180);
    const author = clean(body.author, 180);
    const category = clean(body.category, 100);
    const sourceDescription = clean(body.description, 5000);
    if (!title) return NextResponse.json({ error: "أدخل عنوان الكتاب أولًا." }, { status: 400 });

    const seoInput = {
      slug: clean(body.slug, 90) || "book-import-preview",
      title: clean(body.titleAr, 180) || title,
      title_en: title,
      description: clean(body.descriptionAr, 5000) || sourceDescription,
      description_en: sourceDescription,
      category,
      product_type: "book" as const,
      brand_slug: "mohand-osman",
      keywords: [],
      author,
    };
    const localSeo = generateLocalProductSeo(seoInput);
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    if (!accountId || !token) {
      return NextResponse.json({
        titleAr: "", descriptionEn: "", descriptionAr: "", seo: localSeo,
        aiAvailable: false,
        fetchNote: "خدمة الذكاء الاصطناعي غير مهيأة حاليًا. يمكنك حفظ المسودة، وسيتم إنشاء SEO أساسي محليًا.",
      });
    }

    const prompt = `You are an expert bilingual English-Arabic book listing editor. Preserve the verified English main title exactly. Do not append subtitles or marketing keywords. Translate the title naturally into Modern Standard Arabic. Use only the supplied author, category and description. Never invent plot events, features, page counts, dimensions, format or audience. Rewrite the supplied description in original, clear English without copying its wording, then translate it into fluent Modern Standard Arabic. If the source description is empty, only write high-level descriptions if you confidently know the work; otherwise return empty descriptions. Return one JSON object only: {"title_ar":"","description_en":"","description_ar":""}.
Title: ${title}
Author: ${author}
Category: ${category}
Source description: ${sourceDescription}`;
    let titleAr = "", descriptionEn = "", descriptionAr = "";
    let fetchNote = "";
    try {
      const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, max_tokens: 1500, response_format: { type: "json_object" } }),
        cache: "no-store",
        signal: AbortSignal.timeout(18000),
      });
      const raw = await response.text();
      if (!response.ok) throw new Error(`Cloudflare HTTP ${response.status}`);
      const envelope = JSON.parse(raw) as { success?: boolean; result?: { response?: string } };
      if (!envelope.success || typeof envelope.result?.response !== "string") throw new Error("No generated response");
      const generated = parseObject(envelope.result.response);
      titleAr = clean(generated.title_ar, 180);
      descriptionEn = clean(generated.description_en, 5000);
      descriptionAr = clean(generated.description_ar, 5000);
      if (!descriptionEn && !descriptionAr && !titleAr) throw new Error("No usable generated fields");
    } catch (error) {
      console.error("[book-import] Optional AI retry failed:", error);
      fetchNote = "تعذرت إعادة المحاولة مع الذكاء الاصطناعي هذه المرة. لم تتغير بيانات الكتاب، ويمكن حفظ المسودة دون انتظار الخدمة.";
    }

    const seo = await generateProductSeo({
      ...seoInput,
      title: titleAr || seoInput.title,
      description: descriptionAr || sourceDescription,
      description_en: descriptionEn || sourceDescription,
    });
    return NextResponse.json({
      titleAr, descriptionEn, descriptionAr, seo,
      aiAvailable: Boolean(descriptionEn || descriptionAr || titleAr),
      fetchNote,
    });
  } catch {
    return NextResponse.json({ error: "تعذرت إعادة محاولة إنشاء المحتوى. لم يتم تغيير بيانات الكتاب." }, { status: 500 });
  }
}
