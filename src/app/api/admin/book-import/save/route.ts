import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonProductPage, verifiedAffiliateUrl, createAffiliateImageDraft } from "@/lib/affiliate";

export const runtime = "nodejs";
export const maxDuration = 30;

async function isVerifiedImage(imageUrl: string): Promise<boolean> {
  const head = await fetch(imageUrl, { method: "HEAD", redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(7000) }).catch(() => null);
  if (head?.ok && (head.headers.get("content-type") || "").toLowerCase().startsWith("image/")) return true;
  const get = await fetch(imageUrl, { headers: { Range: "bytes=0-0" }, redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(7000) }).catch(() => null);
  return Boolean(get?.ok && (get.headers.get("content-type") || "").toLowerCase().startsWith("image/"));
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { affiliateUrl?: string; section?: string; imageUrl?: string };
    const affiliateUrl = String(body.affiliateUrl || "").trim();
    const section = body.section;
    const imageUrl = String(body.imageUrl || "").trim();
    if (section !== "books" && section !== "products") return NextResponse.json({ error: "اختر نوع المنتج." }, { status: 400 });
    if (!verifiedAffiliateUrl(affiliateUrl)) return NextResponse.json({ error: "رابط العمولة غير صالح." }, { status: 400 });
    if (!imageUrl.startsWith("https://")) return NextResponse.json({ error: "لم يتم توفير صورة صالحة." }, { status: 400 });

    // Resolve again on save so the stored ASIN/marketplace come from the affiliate destination.
    const response = await fetch(affiliateUrl, {
      redirect: "follow", cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseImageImporter/1.0)" },
      signal: AbortSignal.timeout(18000),
    });
    const html = (await response.text()).slice(0, 1_500_000);
    const source = parseAmazonProductPage(response.url, html);
    if (!response.ok || !source?.asin) return NextResponse.json({ error: "تعذر التحقق من وجهة رابط العمولة. أعد جلب الصورة وحاول الحفظ مرة أخرى." }, { status: 422 });
    if (!(await isVerifiedImage(imageUrl))) {
      return NextResponse.json({ error: "تعذر التحقق من صورة المنتج. أعد جلب الصورة." }, { status: 422 });
    }
    const result = await createAffiliateImageDraft({ section, affiliateUrl, resolvedAmazonUrl: source.url, imageUrl });
    return NextResponse.json({ success: true, ...result, status: "draft" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "ASIN_ALREADY_EXISTS") return NextResponse.json({ error: "هذا الكتاب موجود بالفعل في قائمة كتب العمولة." }, { status: 409 });
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    return NextResponse.json({ error: code === "23505" ? "تعذر إنشاء مسودة بمعرّف فريد. حاول مرة أخرى." : "تعذر حفظ المسودة. حاول مرة أخرى." }, { status: 500 });
  }
}
