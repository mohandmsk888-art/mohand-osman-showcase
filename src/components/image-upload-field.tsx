"use client";

import { useState } from "react";

export function ImageUploadField({ initialUrls = [], locale = "ar", multiple = true, hint, name = "image_urls" }: { initialUrls?: string[]; locale?: "ar" | "en"; multiple?: boolean; hint?: string; name?: string }) {
  const en = locale === "en";
  const [urls, setUrls] = useState<string[]>(initialUrls);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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
    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} disabled={busy} onChange={event => { void upload(event.target.files); event.currentTarget.value = ""; }} className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 text-sm" />
    <input type="hidden" name={name} value={urls.join("\n")} />
    <p className="mt-2 text-xs text-[var(--muted)]">{hint || (en ? "JPG, PNG, WebP or AVIF, up to 5 MB per image." : "JPG أو PNG أو WebP أو AVIF، حتى 5 ميجابايت للصورة.")}</p>
    {busy ? <p role="status" className="mt-2 text-sm">{en ? "Uploading images…" : "جارٍ رفع الصور…"}</p> : null}
    {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    {urls.length ? <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">{urls.map(url => <div key={url} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
      <button type="button" onClick={() => setPreviewUrl(url)} aria-label={en ? "Open full-size image preview" : "فتح معاينة الصورة بالحجم الكامل"} className="block w-full cursor-zoom-in overflow-hidden rounded-lg bg-white p-2">
        <img src={url} alt={en ? "Product image preview" : "معاينة صورة المنتج"} className="mx-auto h-64 w-full object-contain" />
      </button>
      <p className="mt-3 break-all text-xs text-[var(--muted)]" dir="ltr">{url.split("/").pop()}</p>
      <button type="button" onClick={() => setUrls(current => current.filter(item => item !== url))} className="mt-2 font-bold text-red-700">{en ? "Remove from product" : "إزالة الصورة من المنتج"}</button>
    </div>)}</div> : <p className="mt-3 text-xs text-[var(--muted)]">{en ? "No images selected." : "لا توجد صور مضافة."}</p>}
    <p className="mt-2 text-xs text-[var(--muted)]">{en ? "Removing an image here detaches it from this product; it does not immediately delete the stored file." : "إزالة الصورة هنا تفصلها عن هذا المنتج فقط، ولا تحذف الملف من التخزين فوراً."}</p>
    {previewUrl ? <div role="dialog" aria-modal="true" aria-label={en ? "Full-size image preview" : "معاينة الصورة بالحجم الكامل"} onClick={() => setPreviewUrl(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div onClick={event => event.stopPropagation()} className="relative flex max-h-[92vh] w-full max-w-5xl flex-col items-center rounded-xl bg-white p-4">
        <button type="button" autoFocus onClick={() => setPreviewUrl(null)} className="mb-3 self-end rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-bold">{en ? "Close" : "إغلاق"}</button>
        <img src={previewUrl} alt={en ? "Full-size product image" : "صورة المنتج بالحجم الكامل"} className="max-h-[78vh] max-w-full object-contain" />
      </div>
    </div> : null}
  </div>;
}
