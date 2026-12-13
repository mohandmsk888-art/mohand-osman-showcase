import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonProductUrl } from "@/lib/affiliate";

export const runtime = "nodejs";
export const maxDuration = 30;

function imageFromHtml(html: string): string {
  const tags = [...html.matchAll(/<meta\\b[^>]*>/gi)].map(match => match[0]);
  for (const tag of tags) {
    const key = tag.match(/(?:property|name)\\s*=\\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (key !== "og:image" && key !== "twitter:image") continue;
    const value = tag.match(/content\\s*=\\s*["']([^"']+)["']/i)?.[1];
    if (value?.startsWith("https://")) return value.replace(/&amp;/g, "&");
  }
  const hires = html.match(/data-old-hires=["']([^"']+)["']/i)?.[1];
  if (hires?.startsWith("https://")) return hires.replace(/&amp;/g, "&");
  const dynamic = html.match(/["']hiRes["']\\s*:\\s*["']([^"']+)["']/i)?.[1];
  return dynamic?.startsWith("https://") ? dynamic.replace(/&amp;/g, "&") : "";
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { sourceUrl?: string };
    const source = parseAmazonProductUrl(String(body.sourceUrl || "").trim());
    if (!source?.asin) return NextResponse.json({ error: "أدخل رابط صفحة منتج عامة من Amazon يحتوي على ASIN صحيح." }, { status: 400 });
    const response = await fetch(source.url, {
      redirect: "follow", cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseImageImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(18000),
    });
    const finalSource = parseAmazonProductUrl(response.url);
    if (!response.ok || !finalSource?.asin || finalSource.asin !== source.asin) return NextResponse.json({ error: "تعذر الوصول إلى صفحة المنتج العامة على أمازون." }, { status: 422 });
    const html = (await response.text()).slice(0, 1500000);
    const imageUrl = imageFromHtml(html);
    if (!imageUrl) return NextResponse.json({ error: "لم تتمكن أمازون من إظهار صورة المنتج لهذه الصفحة. جرّب رابط المنتج المباشر أو ارفع الصورة يدويًا." }, { status: 422 });
    const image = new URL(imageUrl);
    if (image.protocol !== "https:" || image.hostname !== "m.media-amazon.com") return NextResponse.json({ error: "تعذر التحقق من مصدر صورة آمن." }, { status: 422 });
    return NextResponse.json({ success: true, asin: source.asin, marketplace: source.marketplace, imageUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر جلب صورة المنتج." }, { status: 422 });
  }
}
