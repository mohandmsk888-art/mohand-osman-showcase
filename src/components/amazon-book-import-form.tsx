"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type ImportResult = { section: "books" | "products"; asin: string; marketplace: string; imageUrl: string };

export function AmazonBookImportForm({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [section, setSection] = useState<"books" | "products">("books");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess(""); setResult(null);
    try {
      const response = await fetch("/api/admin/book-import", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ affiliateUrl, section }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not retrieve the product image." : "تعذر جلب صورة المنتج."));
      setResult(data as ImportResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : (en ? "Import failed." : "تعذر الاستيراد."));
    } finally { setBusy(false); }
  }

  async function saveDraft() {
    if (!result) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/admin/book-import/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ affiliateUrl, section, imageUrl: result.imageUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not save the draft." : "تعذر حفظ المسودة."));
      setSuccess(en ? "Image saved. An empty draft was created successfully." : "تم حفظ الصورة وإنشاء مسودة فارغة بنجاح.");
      setResult(null);
      setAffiliateUrl("");
    } catch (e) {
      setError(e instanceof Error ? e.message : (en ? "Could not save the draft." : "تعذر حفظ المسودة."));
    } finally { setSaving(false); }
  }

  const tab = section === "books" ? "affiliate-books" : "affiliate-products";
  return <div className="mt-6 grid gap-6">
    <form onSubmit={fetchImage} className="grid gap-4 rounded-2xl border border-[var(--line)] bg-white p-5">
      <fieldset className="grid gap-3">
        <legend className="text-sm font-bold">{en ? "Product type" : "نوع المنتج"}</legend>
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3"><input type="radio" name="section" checked={section === "books"} onChange={() => { setSection("books"); setResult(null); }} />{en ? "Amazon affiliate book" : "كتاب أمازون بالعمولة"}</label>
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] p-3"><input type="radio" name="section" checked={section === "products"} onChange={() => { setSection("products"); setResult(null); }} />{en ? "Amazon affiliate product" : "منتج من متجر أمازون"}</label>
      </fieldset>
      <label className="block text-sm font-bold">{en ? "Your Amazon Associates affiliate link" : "رابط العمولة الخاص بك من أمازون"}
        <input required type="url" value={affiliateUrl} onChange={event => { setAffiliateUrl(event.target.value); setResult(null); }} placeholder="https://amzn.to/..." dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" />
      </label>
      <p className="text-xs leading-6 text-[var(--muted)]">{en ? "The same exact link is saved and used as the visitor destination. No separate public source link is needed." : "سيُحفظ الرابط نفسه كما أدخلته وسيُستخدم عند ضغط الزائر. لا تحتاج إلى رابط مصدر منفصل."}</p>
      <button type="submit" disabled={busy || !affiliateUrl.trim()} className="btn btn-dark w-full">{busy ? (en ? "Retrieving image…" : "جارٍ جلب الصورة…") : (en ? "Retrieve product image" : "جلب صورة المنتج فقط")}</button>
    </form>

    {error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p> : null}
    {success ? <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">{success}<div className="mt-3"><Link href={`/admin?tab=${tab}`} className="font-bold underline">{en ? "Open the selected category" : "فتح القسم الذي اخترته"}</Link></div></div> : null}

    {result ? <section className="grid gap-4 rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-black">{en ? "Retrieved product image" : "صورة المنتج المستخرجة"}</h2><span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-900">{en ? "Draft only" : "مسودة فقط"}</span></div>
      <div className="mx-auto max-w-[260px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]"><img src={result.imageUrl} alt={en ? "Amazon product" : "صورة منتج أمازون"} className="h-auto w-full object-contain" /></div>
      <p className="text-xs text-[var(--muted)]" dir="ltr">ASIN: {result.asin} · {result.marketplace}</p>
      <p className="text-sm leading-6 text-[var(--muted)]">{en ? "Only the image and affiliate URL will be saved. Title, author, description, category, slug and SEO remain blank for you to complete later in the draft editor." : "سيتم حفظ الصورة ورابط العمولة فقط. ستظل خانات العنوان والمؤلف والوصف والتصنيف والـ slug وSEO فارغة لتكملها لاحقًا من صفحة تعديل المسودة."}</p>
      <button type="button" onClick={saveDraft} disabled={saving} className="btn btn-dark w-full">{saving ? (en ? "Saving draft…" : "جارٍ حفظ المسودة…") : (en ? "Save as draft" : "حفظ كمسودة")}</button>
    </section> : null}
  </div>;
}
