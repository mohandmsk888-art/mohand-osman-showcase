"use client";

import { useState } from "react";

type AmazonImagePreview = { asin: string; marketplace: string; imageUrl: string };

export function ImageUploadField({ initialUrls = [], locale = "ar", multiple = true, hint, name = "image_urls", enableAmazonImport = false }: { initialUrls?: string[]; locale?: "ar" | "en"; multiple?: boolean; hint?: string; name?: string; enableAmazonImport?: boolean }) {
  const en = locale === "en";
  const [urls, setUrls] = useState<string[]>(initialUrls);
  const [busy, setBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [savingImport, setSavingImport] = useState(false);
  const [error, setError] = useState("");
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [importPreview, setImportPreview] = useState<AmazonImagePreview | null>(null);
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

  async function retrieveAmazonImage() {
    setImportBusy(true); setImportError(""); setImportSuccess(""); setImportPreview(null);
    try {
      const response = await fetch("/api/admin/amazon-image", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not retrieve an image from Amazon." : "تعذر جلب الصورة من أمازون."));
      setImportPreview(data as AmazonImagePreview);
    } catch (e) {
      setImportError(e instanceof Error ? e.message : (en ? "Image retrieval failed." : "فشل جلب الصورة."));
    } finally { setImportBusy(false); }
  }

  async function acceptAmazonImage() {
    if (!importPreview) return;
    setSavingImport(true); setImportError(""); setImportSuccess("");
    try {
      const response = await fetch("/api/admin/amazon-image/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl, imageUrl: importPreview.imageUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not save the imported image." : "تعذر حفظ الصورة المستوردة."));
      setUrls(current => multiple ? [...current, data.url as string] : [data.url as string]);
      setImportPreview(null); setSourceUrl("");
      setImportSuccess(en ? "Image added to this product. Save the product as a draft below." : "تمت إضافة الصورة إلى المنتج. احفظ المنتج كمسودة من الزر أدناه.");
    } catch (e) {
      setImportError(e instanceof Error ? e.message : (en ? "Could not save the image." : "تعذر حفظ الصورة."));
    } finally { setSavingImport(false); }
  }

  return <div>
    {enableAmazonImport ? <section className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
      <p className="text-sm font-bold">{en ? "Import image from a public Amazon product link" : "استيراد الصورة من رابط أمازون العام"}</p>
      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{en ? "Works with public book and T-shirt product pages. No Associates link is required. The image will be added to this form only; it will not create or publish a product." : "يعمل مع صفحات الكتب والتيشيرتات العامة، ولا يحتاج إلى رابط عمولة. ستُضاف الصورة إلى هذا النموذج فقط، ولن يُنشأ منتج تلقائيًا أو يُنشر."}</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input type="url" value={sourceUrl} onChange={event => { setSourceUrl(event.target.value); setImportPreview(null); setImportError(""); setImportSuccess(""); }} placeholder="https://www.amazon.com/dp/XXXXXXXXXX" dir="ltr" className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-white p-3 text-sm" />
        <button type="button" disabled={importBusy || !sourceUrl.trim()} onClick={retrieveAmazonImage} className="btn btn-dark">{importBusy ? (en ? "Retrieving…" : "جارٍ الجلب…") : (en ? "Retrieve image" : "جلب الصورة")}</button>
      </div>
      {importError ? <p role="alert" className="mt-2 text-sm text-red-700">{importError}</p> : null}
      {importSuccess ? <p role="status" className="mt-2 text-sm text-green-700">{importSuccess}</p> : null}
      {importPreview ? <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[var(--line)] bg-white p-3 sm:flex-row sm:items-center">
        <img src={importPreview.imageUrl} alt={en ? "Amazon product image preview" : "معاينة صورة المنتج من أمازون"} className="mx-auto max-h-56 max-w-40 object-contain" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[var(--muted)]" dir="ltr">ASIN: {importPreview.asin} · {importPreview.marketplace}</p>
          <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{en ? "Check the image, then add it to the product image field." : "راجع الصورة، ثم أضفها إلى خانة صور المنتج."}</p>
          <button type="button" disabled={savingImport} onClick={acceptAmazonImage} className="btn btn-dark mt-3 w-full">{savingImport ? (en ? "Saving image…" : "جارٍ حفظ الصورة…") : (en ? "Use this image" : "اعتماد الصورة")}</button>
        </div>
      </div> : null}
    </section> : null}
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
