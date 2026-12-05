"use client";

import { useState } from "react";

export function ImageUploadField({ initialUrls = [], locale = "ar" }: { initialUrls?: string[]; locale?: "ar" | "en" }) {
  const en = locale === "en";
  const [urls, setUrls] = useState<string[]>(initialUrls);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const added: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || (en ? "Image upload failed" : "فشل رفع الصورة"));
        added.push(data.url as string);
      }
      setUrls(current => [...current, ...added]);
    } catch (e) {
      setError(e instanceof Error ? e.message : (en ? "Unable to upload image" : "تعذر رفع الصورة"));
    } finally {
      setBusy(false);
    }
  }

  return <div>
    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={busy} onChange={event => { void upload(event.target.files); event.currentTarget.value = ""; }} className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
    <input type="hidden" name="image_urls" value={urls.join("\n")} />
    <p className="mt-2 text-xs text-[var(--muted)]">{en ? "JPG, PNG, WebP or AVIF, up to 5 MB per image." : "JPG أو PNG أو WebP أو AVIF، حتى 5 ميجابايت للصورة."}</p>
    {busy ? <p role="status" className="mt-2 text-sm">{en ? "Uploading images…" : "جارٍ رفع الصور…"}</p> : null}
    {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    {urls.length ? <div className="mt-3 space-y-2">{urls.map(url => <div key={url} className="flex items-center gap-3 rounded-lg bg-[var(--surface)] p-2">
      <img src={url} alt="" className="h-16 w-12 rounded object-cover" />
      <span className="min-w-0 flex-1 truncate text-xs" dir="ltr">{url.split("/").pop()}</span>
      <button type="button" onClick={() => setUrls(current => current.filter(item => item !== url))} className="shrink-0 font-bold text-red-700">{en ? "Remove from product" : "إزالة من المنتج"}</button>
    </div>)}</div> : <p className="mt-3 text-xs text-[var(--muted)]">{en ? "No images selected." : "لا توجد صور مضافة."}</p>}
    <p className="mt-2 text-xs text-[var(--muted)]">{en ? "Removing an image here detaches it from this product; it does not immediately delete the stored file." : "إزالة الصورة هنا تفصلها عن هذا المنتج فقط، ولا تحذف الملف من التخزين فوراً."}</p>
  </div>;
}
