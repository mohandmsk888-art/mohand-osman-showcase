import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createDraftProduct, saveProductSeo, verifiedAmazonUrl, type ProductSeoMetadata } from "@/lib/products";
import { normalizeTshirtAudience } from "@/lib/products";

export const runtime = "nodejs";

function textValue(value: unknown, max: number) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function validSeo(value: unknown): value is ProductSeoMetadata {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  const ar = data.ar;
  const en = data.en;
  if (!ar || typeof ar !== "object" || !en || typeof en !== "object") return false;
  const arData = ar as Record<string, unknown>;
  const enData = en as Record<string, unknown>;
  return typeof arData.title === "string" && typeof arData.description === "string" && Array.isArray(arData.keywords) && typeof enData.title === "string" && typeof enData.description === "string" && Array.isArray(enData.keywords);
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
    let seoSaved = true;
    try { await saveProductSeo(slug, data.seo); } catch { seoSaved = false; }
    return NextResponse.json({ success: true, slug, status: "draft", seoSaved });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    return NextResponse.json({ error: code === "23505" ? "معرّف الرابط مستخدم بالفعل. غيّره ثم حاول." : "تعذر حفظ الكتاب كمسودة. راجع البيانات وحاول مرة أخرى." }, { status: 500 });
  }
}
