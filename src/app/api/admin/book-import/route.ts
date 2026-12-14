import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonProductPage, verifiedAffiliateUrl } from "@/lib/affiliate";

export const runtime = "nodejs";
export const maxDuration = 30;

function imageFromHtml(html: string): string {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => match[0]);
  for (const tag of tags) {
    const key = tag.match(/(?:property|name)\s*=\s*["]([^"]+)["]/i)?.[1]?.toLowerCase();
    if (key !== "og:image" && key !== "twitter:image") continue;
    const value = tag.match(/content\s*=\s*["]([^"]+)["]/i)?.[1];
    if (value?.startsWith("https://")) return value.replace(/&amp;/g, "&");
  }
  const hires = html.match(/data-old-hires=["]([^"]+)["]/i)?.[1];
  if (hires?.startsWith("https://")) return hires.replace(/&amp;/g, "&");
  const dynamic = html.match(/["]hiRes["]\s*:\s*["]([^"]+)["]/i)?.[1];
  return dynamic?.startsWith("https://") ? dynamic.replace(/&amp;/g, "&") : "";
}

async function isVerifiedImage(imageUrl: string): Promise<boolean> {
  const head = await fetch(imageUrl, { method: "HEAD", redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(7000) }).catch(() => null);
  if (head?.ok && (head.headers.get("content-type") || "").toLowerCase().startsWith("image/")) return true;
  const get = await fetch(imageUrl, { headers: { Range: "bytes=0-0" }, redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(7000) }).catch(() => null);
  return Boolean(get?.ok && (get.headers.get("content-type") || "").toLowerCase().startsWith("image/"));
}

async function resolveAffiliate(affiliateUrl: string): Promise<{ targetUrl: string; imageUrl: string }> {
  const response = await fetch(affiliateUrl, {
    redirect: "follow",
    cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseImageImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(18000),
  });
  const targetUrl = response.url;
  const html = (await response.text()).slice(0, 1_500_000);
  const source = parseAmazonProductPage(targetUrl, html);
  if (!response.ok || !source?.asin) throw new Error("لم نتمكن من تحديد صفحة المنتج النهائية من رابط العمولة. تأكد أن الرابط المختصر ما زال صالحاً على أمازون.");
  let imageUrl = imageFromHtml(html);
  if (!imageUrl) imageUrl = `https://m.media-amazon.com/images/P/${source.asin}.01._SCLZZZZZZZ_.jpg`;
  if (!(await isVerifiedImage(imageUrl))) {
    throw new Error("وصلنا إلى المنتج، لكن تعذر التحقق من صورة صالحة له. لم تُنشأ مسودة.");
  }
  return { targetUrl: source.url, imageUrl };
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { affiliateUrl?: string; section?: string };
    const affiliateUrl = String(body.affiliateUrl || "").trim();
    const section = body.section;
    if (section !== "books" && section !== "products") return NextResponse.json({ error: "اختر نوع المنتج." }, { status: 400 });
    if (!verifiedAffiliateUrl(affiliateUrl)) return NextResponse.json({ error: "أدخل رابط عمولة HTTPS صالحًا من أمازون." }, { status: 400 });
    const resolved = await resolveAffiliate(affiliateUrl);
    const source = parseAmazonProductPage(resolved.targetUrl, "");
    if (!source?.asin) throw new Error("تعذر تحديد رقم المنتج من رابط العمولة.");
    return NextResponse.json({ success: true, section, asin: source.asin, marketplace: source.marketplace, imageUrl: resolved.imageUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر جلب صورة المنتج." }, { status: 422 });
  }
}
