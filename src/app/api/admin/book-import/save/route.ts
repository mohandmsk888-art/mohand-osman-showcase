import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { verifiedAmazonUrl, type ProductSeoMetadata } from "@/lib/products";
import { createAffiliateProduct, parseAmazonProductUrl, verifiedAffiliateUrl } from "@/lib/affiliate";
import { generateLocalProductSeo } from "@/lib/seo-generator";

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
  return typeof arData.title === "string" && Boolean(arData.title.trim()) && typeof arData.description === "string" && Boolean(arData.description.trim()) && Array.isArray(arData.keywords) && typeof enData.title === "string" && Boolean(enData.title.trim()) && typeof enData.description === "string" && Boolean(enData.description.trim()) && Array.isArray(enData.keywords);
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const data = await request.json() as Record<string, unknown>;
    const title = textValue(data.title, 180);
    const titleAr = textValue(data.titleAr, 180);
    const author = textValue(data.author, 180);
    const category = textValue(data.category, 100);
    const description = textValue(data.description, 5000);
    const descriptionAr = textValue(data.descriptionAr, 5000);
    const slug = textValue(data.slug, 90).toLowerCase();
    const amazonUrl = verifiedAmazonUrl(textValue(data.sourceAmazonUrl ?? data.amazonUrl, 2000));
    const sourceIdentity = amazonUrl ? parseAmazonProductUrl(amazonUrl) : null;
    const expectedAsin = textValue(data.asin, 10).toUpperCase();
    const affiliateUrl = verifiedAffiliateUrl(textValue(data.affiliateUrl, 2000));
    const images = Array.isArray(data.images) ? data.images.map(value => textValue(value, 2000)).filter(value => /^https:\/\//i.test(value)).slice(0, 5) : [];
    if (!title) return NextResponse.json({ error: "أدخل عنوان الكتاب بالإنجليزية." }, { status: 400 });
    if (!slug.match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)) return NextResponse.json({ error: "معرّف الرابط غير صالح. استخدم أحرفًا إنجليزية صغيرة وأرقامًا وشرطات فقط." }, { status: 400 });
    if (!amazonUrl || !sourceIdentity?.asin) return NextResponse.json({ error: "رابط أمازون الأصلي غير صالح أو مفقود. أعد استخراج الكتاب من رابط مباشر." }, { status: 400 });
    if (!expectedAsin || sourceIdentity.asin !== expectedAsin) return NextResponse.json({ error: "تغير رابط أمازون بعد التحليل أو لا يطابق الكتاب المستورد. أعد تحليل الرابط قبل الحفظ." }, { status: 409 });
    if (data.affiliateUrl && !affiliateUrl) return NextResponse.json({ error: "رابط العمولة غير صالح. صححه أو اترك الخانة فارغة لحفظ المسودة." }, { status: 400 });
    const seoMetadata = validSeo(data.seo) ? data.seo : generateLocalProductSeo({
      slug,
      title: titleAr || title,
      title_en: title,
      description: descriptionAr || description,
      description_en: description,
      category,
      product_type: "book",
      brand_slug: "mohand-osman",
      keywords: [],
      author,
    });
    const imageUrl = images[0] || "";
    // Imported third-party titles belong in the affiliate-books catalogue, never the user's own KDP catalogue.
    const affiliateDescription = description;
    await createAffiliateProduct({
      slug,
      section: "books",
      title: titleAr || title,
      titleEn: title,
      author,
      description: descriptionAr,
      descriptionEn: affiliateDescription,
      amazonUrl,
      affiliateUrl: affiliateUrl || "",
      imageUrl,
      category,
      subcategory: "",
      seoMetadata,
    });
    return NextResponse.json({ success: true, slug, status: "draft", destination: "affiliate-books", seoSaved: true, seoModel: seoMetadata.model });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    const message = error instanceof Error ? error.message : "";
    if (message === "ASIN_ALREADY_EXISTS") return NextResponse.json({ error: "هذا الكتاب موجود بالفعل في قائمة كتب العمولة. افتح المنتج الموجود بدل إنشاء نسخة مكررة." }, { status: 409 });
    return NextResponse.json({ error: code === "23505" ? "معرّف الرابط مستخدم بالفعل. غيّره ثم حاول." : "تعذر حفظ الكتاب كمسودة. راجع البيانات وحاول مرة أخرى." }, { status: 500 });
  }
}
