import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonProductUrl } from "@/lib/affiliate";
import { createKdpImageDraft } from "@/lib/products";

export const runtime = "nodejs";
export const maxDuration = 30;

function extractImageFromHtml(html: string): string {
  const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => match[0]);
  for (const tag of tags) {
    const key = tag.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (key !== "og:image" && key !== "twitter:image") continue;
    const value = tag.match(/content\s*=\s*["']([^"']+)["']/i)?.[1];
    if (value?.startsWith("https://")) return value.replace(/&amp;/g, "&");
  }
  const hires = html.match(/data-old-hires=["']([^"']+)["']/i)?.[1];
  if (hires?.startsWith("https://")) return hires.replace(/&amp;/g, "&");
  const dynamic = html.match(/["']hiRes["']\s*:\s*["']([^"']+)["']/i)?.[1];
  return dynamic?.startsWith("https://") ? dynamic.replace(/&amp;/g, "&") : "";
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let client: S3Client | null = null;
  try {
    const body = await request.json() as { sourceUrl?: string; imageUrl?: string };
    const sourceUrl = String(body.sourceUrl || "").trim();
    const imageUrl = String(body.imageUrl || "").trim();
    const source = parseAmazonProductUrl(sourceUrl);
    if (!source?.asin) return NextResponse.json({ error: "رابط أمازون العام غير صالح أو لا يحتوي على ASIN." }, { status: 400 });
    const requestedImage = new URL(imageUrl);
    if (requestedImage.protocol !== "https:" || requestedImage.hostname !== "m.media-amazon.com") return NextResponse.json({ error: "رابط صورة الغلاف غير صالح." }, { status: 400 });

    // Re-fetch the public product page on save and verify that its current cover matches the preview.
    const page = await fetch(source.url, {
      redirect: "follow", cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MohandShowcaseKdpImporter/1.0)", "Accept-Language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(18000),
    });
    const finalSource = parseAmazonProductUrl(page.url);
    if (!page.ok || !finalSource?.asin || finalSource.asin !== source.asin) return NextResponse.json({ error: "تعذر التحقق من رابط الكتاب على أمازون." }, { status: 422 });
    const html = (await page.text()).slice(0, 1500000);
    const currentImage = extractImageFromHtml(html);
    if (currentImage && currentImage !== imageUrl) return NextResponse.json({ error: "تغيرت صورة الغلاف منذ المعاينة. أعد جلب الصورة قبل الحفظ." }, { status: 409 });

    const imageResponse = await fetch(imageUrl, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    const contentType = (imageResponse.headers.get("content-type") || "").split(";")[0].toLowerCase();
    if (!imageResponse.ok || !["image/jpeg", "image/png", "image/webp"].includes(contentType) || new URL(imageResponse.url).hostname !== "m.media-amazon.com") return NextResponse.json({ error: "تعذر تنزيل صورة غلاف صالحة من أمازون." }, { status: 422 });
    const bytes = Buffer.from(await imageResponse.arrayBuffer());
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) return NextResponse.json({ error: "حجم صورة الغلاف غير صالح (الحد الأقصى 5 ميجابايت)." }, { status: 422 });

    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    if (!endpoint || !accessKeyId || !secretAccessKey || !process.env.AWS_REGION) return NextResponse.json({ error: "إعدادات تخزين الصور غير مكتملة على الخادم." }, { status: 503 });
    const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
    const key = `products/${randomUUID()}.${extension}`;
    client = new S3Client({ region: process.env.AWS_REGION, endpoint, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } });
    await client.send(new PutObjectCommand({ Bucket: "showcase-images", Key: key, Body: bytes, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }));
    const base = endpoint.replace(/\/$/, "");
    const storedImageUrl = `${base}/showcase-images/${key}`;
    try {
      const result = await createKdpImageDraft({ asin: source.asin, amazonUrl: source.url, imageUrl: storedImageUrl });
      return NextResponse.json({ success: true, ...result, status: "draft" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      await client.send(new DeleteObjectCommand({ Bucket: "showcase-images", Key: key })).catch(() => undefined);
      return NextResponse.json({ error: message === "KDP_BOOK_ALREADY_EXISTS" ? "هذا الكتاب موجود بالفعل في تبويب كتبي (KDP)." : "تعذر إنشاء مسودة الكتاب. لم يتم حفظ سجل جديد." }, { status: message === "KDP_BOOK_ALREADY_EXISTS" ? 409 : 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر حفظ مسودة الكتاب." }, { status: 422 });
  } finally {
    client?.destroy();
  }
}
