"use server";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createDraftProduct, saveProductSeo, verifiedAmazonUrl, type ProductSeoMetadata } from "@/lib/products";
import { normalizeTshirtAudience } from "@/lib/products";

export const runtime = "nodejs";

function textValue(value: unknown, max: number) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function validSeo(value: unknown): value is ProductSeoMetadata {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, any>;
  return Boolean(data.ar && data.en && typeof data.ar.title === "string" && typeof data.ar.description === "string" && Array.isArray(data.ar.keywords) && typeof data.en.title === "string" && typeof data.en.description === "string" && Array.isArray(data.en.keywords));
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const data = await request.json() as Record<string, unknown>;
    const title = textValue(data.title, 180);
    const author = textValue(data.author, 180);
    const category = textValue(data.category, 100);
    const description = textValue(data.description, 5000);
    const slug = textValue(data.slug, 90).toLowerCase();
    const amazonUrl = verifiedAmazonUrl(textValue(data.amazonUrl, 2000));
    const images = Array.isArray(data.images) ? data.images.map(value => textValue(value, 2000)).filter(value => /^https:\/\//i.test(value)).slice(0, 5) : [];
    if (!title || !slug.match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) || !amazonUrl || !validSeo(data.seo)) return NextResponse.json({ error: "راجع العنوان ومعرّف الرابط ورابط أمازون وبيانات SEO." }, { status: 400 });
    await createDraftProduct({ title, titleEn: title, slug, brand: "mohand-osman", productType: "book", description: "", descriptionEn: description, amazonUrl, images, shirtColors: [], shirtAudience: normalizeTshirtAudience("men"), category, author });
    await saveProductSeo(slug, data.seo);
    return NextResponse.json({ success: true, slug, status: "draft" });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    return NextResponse.json({ error: code === "23505" ? "معرّف الرابط مستخدم بالفعل. غيّره ثم حاول." : "تعذر حفظ الكتاب كمسودة. راجع البيانات وحاول مرة أخرى." }, { status: 500 });
  }
}
