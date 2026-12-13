import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonProductUrl } from "@/lib/affiliate";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let client: S3Client | null = null;
  try {
    const body = await request.json() as { sourceUrl?: string; imageUrl?: string };
    const source = parseAmazonProductUrl(String(body.sourceUrl || "").trim());
    const imageUrl = String(body.imageUrl || "").trim();
    if (!source?.asin) return NextResponse.json({ error: "رابط أمازون العام غير صالح." }, { status: 400 });
    const requested = new URL(imageUrl);
    if (requested.protocol !== "https:" || requested.hostname !== "m.media-amazon.com") return NextResponse.json({ error: "رابط صورة أمازون غير صالح." }, { status: 400 });
    const response = await fetch(imageUrl, { cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(12000) });
    if (!response.ok || new URL(response.url).hostname !== "m.media-amazon.com") return NextResponse.json({ error: "تعذر تنزيل صورة المنتج من أمازون." }, { status: 422 });
    const contentType = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
    const extensions: Record<string,string> = { "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/avif":"avif" };
    if (!extensions[contentType]) return NextResponse.json({ error: "نوع صورة المنتج غير مدعوم." }, { status: 422 });
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) return NextResponse.json({ error: "حجم الصورة غير صالح (الحد الأقصى 5 ميجابايت)." }, { status: 422 });
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    if (!endpoint || !accessKeyId || !secretAccessKey || !process.env.AWS_REGION) return NextResponse.json({ error: "إعدادات تخزين الصور غير مكتملة على الخادم." }, { status: 503 });
    const key = `products/${randomUUID()}.${extensions[contentType]}`;
    client = new S3Client({ region: process.env.AWS_REGION, endpoint, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } });
    await client.send(new PutObjectCommand({ Bucket: "showcase-images", Key: key, Body: bytes, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }));
    return NextResponse.json({ success: true, url: `${endpoint.replace(/\\/$/, "")}/showcase-images/${key}` });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر حفظ صورة المنتج." }, { status: 422 });
  } finally { client?.destroy(); }
}
