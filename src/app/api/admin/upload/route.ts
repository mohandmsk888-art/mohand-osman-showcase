import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const runtime = "nodejs";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function matchesImageSignature(bytes: Buffer, type: string) {
  if (type === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (type === "image/avif") return bytes.length >= 12 && bytes.toString("ascii", 4, 8) === "ftyp" && /^(avif|avis)$/.test(bytes.toString("ascii", 8, 12));
  return false;
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type) || file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "اختر صورة JPG أو PNG أو WebP أو AVIF بحجم لا يتجاوز 5 ميجابايت." }, { status: 400 });
  }

  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!endpoint || !accessKeyId || !secretAccessKey || !process.env.AWS_REGION) {
    return NextResponse.json({ error: "إعدادات تخزين الصور غير مكتملة على الخادم." }, { status: 503 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesImageSignature(bytes, file.type)) {
    return NextResponse.json({ error: "محتوى الملف لا يطابق نوع الصورة المعلن." }, { status: 400 });
  }

  const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" } as const)[file.type as "image/jpeg" | "image/png" | "image/webp" | "image/avif"];
  const key = `products/${randomUUID()}.${extension}`;
  const client = new S3Client({
    region: process.env.AWS_REGION,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });

  try {
    await client.send(new PutObjectCommand({
      Bucket: "showcase-images",
      Key: key,
      Body: bytes,
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }));
    const base = endpoint.replace(/\/$/, "");
    return NextResponse.json({ url: `${base}/showcase-images/${key}` });
  } catch (error) {
    const cause = error as { name?: string; message?: string; Code?: string; code?: string; $metadata?: { httpStatusCode?: number; requestId?: string } };
    const code = cause.Code || cause.code || cause.name || "StorageError";
    console.error("Neon object storage upload failed", {
      code,
      message: cause.message || "No error message",
      httpStatusCode: cause.$metadata?.httpStatusCode,
      requestId: cause.$metadata?.requestId,
    });
    return NextResponse.json({ error: "تعذر رفع الصورة إلى التخزين (" + code + ")." }, { status: 502 });
  } finally {
    client.destroy();
  }
}
