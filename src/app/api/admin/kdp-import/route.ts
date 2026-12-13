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

async function resolvePublicBook(sourceUrl: string) {
  const source = parseAmazonProductUrl(sourceUrl);
  if (!source?.asin) throw new Error("أدخل رابط كتاب عام صحيحًا من Amazon يحتوي على رقم المنتج ASIN.");
  const response = await fetch(source.url, {
    redirect: "follow", cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseKdpImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(18000),
  });
  const finalSource = parseAmazonProductUrl(response.url);
  if (!response.ok || !finalSource?.asin || finalSource.asin !== source.asin) throw new Error("تعذر الوصول إلى صفحة الكتاب العامة على أمازون.");
  const html = (await response.text()).slice(0, 1500000);
  let imageUrl = imageFromHtml(html);
  if (!imageUrl) imageUrl = `https://m.media-amazon.com/images/P/${source.asin}.01._SCLZZZZZZZ_.jpg`;
  const image = new URL(imageUrl);
  if (image.protocol !== "https:" || image.hostname !== "m.media-amazon.com") throw new Error("تعذر التحقق من صورة غلاف آمنة.");
  return { source, imageUrl };
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { sourceUrl?: string };
    const sourceUrl = String(body.sourceUrl || "").trim();
    const resolved = await resolvePublicBook(sourceUrl);
    return NextResponse.json({ success: true, asin: resolved.source.asin, marketplace: resolved.source.marketplace, imageUrl: resolved.imageUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر جلب غلاف الكتاب." }, { status: 422 });
  }
}
