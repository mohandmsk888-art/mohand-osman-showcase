"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type ImportResult = { asin: string; marketplace: string; imageUrl: string };

export function KdpPublicLinkImportForm({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [sourceUrl, setSourceUrl] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess(""); setResult(null);
    try {
      const response = await fetch("/api/admin/kdp-import", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not retrieve the book cover." : "تعذر جلب غلاف الكتاب."));
      setResult(data as ImportResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : (en ? "Import failed." : "تعذر الاستيراد."));
    } finally { setBusy(false); }
  }

  async function saveDraft() {
    if (!result) return;
    setSaving(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/admin/kdp-import/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl, imageUrl: result.imageUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (en ? "Could not save the draft." : "تعذر حفظ المسودة."));
      setSuccess(en ? "Your KDP book cover was saved as a draft in My KDP books." : "تم حفظ غلاف كتابك كمسودة داخل تبويب كتبي (KDP).");
      setResult(null); setSourceUrl("");
    } catch (e) {
      setError(e instanceof Error ? e.message : (en ? "Could not save the draft." : "تعذر حفظ المسودة."));
    } finally { setSaving(false); }
  }

  return <section id="kdp-public-link-import" className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
    <div className="mb-4">
      <p className="text-xs font-black tracking-wide text-[var(--muted)]">KDP / PUBLIC AMAZON LINK</p>
      <h3 className="mt-1 text-lg font-black">{en ? "Import my KDP book by its public Amazon link" : "استيراد كتابي من KDP بالرابط العام"}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{en ? "Paste the normal public Amazon product URL for a book you published through KDP. No Associates link is needed." : "ألصق رابط صفحة كتابك العام على أمازون. لا تحتاج إلى رابط عمولة لأن الكتاب من كتبك المنشورة عبر KDP."}</p>
    </div>
    <form onSubmit={fetchImage} className="grid gap-3">
      <label className="block text-sm font-bold">{en ? "Public Amazon book URL" : "الرابط العام للكتاب على أمازون"}
        <input required type="url" value={sourceUrl} onChange={event => { setSourceUrl(event.target.value); setResult(null); setError(""); setSuccess(""); }} placeholder="https://www.amazon.com/dp/XXXXXXXXXX" dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white p-3" />
      </label>
      <button type="submit" disabled={busy || !sourceUrl.trim()} className="btn btn-dark w-full">{busy ? (en ? "Retrieving cover…" : "جارٍ جلب الغلاف…") : (en ? "Retrieve book cover" : "جلب صورة الغلاف")}</button>
    </form>
    {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}
    {success ? <div role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{success}<div className="mt-2"><Link href="/admin?tab=my-books&status=draft" className="font-bold underline">{en ? "View my drafts" : "عرض مسوداتي"}</Link></div></div> : null}
    {result ? <div className="mt-4 grid gap-4 rounded-xl border border-[var(--line)] bg-white p-4 sm:grid-cols-[150px_1fr] sm:items-center">
      <div className="mx-auto w-full max-w-[150px] overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]"><img src={result.imageUrl} alt={en ? "Book cover preview" : "معاينة غلاف الكتاب"} className="h-auto w-full object-contain" /></div>
      <div className="min-w-0">
        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{en ? "Draft only" : "حفظ كمسودة فقط"}</span>
        <p className="mt-2 text-xs text-[var(--muted)]" dir="ltr">ASIN: {result.asin} · {result.marketplace}</p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{en ? "The cover and public Amazon URL will be saved in your own KDP books. You can complete the title, author, descriptions and SEO later." : "سيُحفظ الغلاف والرابط العام ضمن كتبك أنت. يمكنك استكمال العنوان والمؤلف والوصف وSEO لاحقًا من تعديل المسودة."}</p>
        <button type="button" onClick={saveDraft} disabled={saving} className="btn btn-dark mt-3 w-full">{saving ? (en ? "Saving draft…" : "جارٍ حفظ المسودة…") : (en ? "Save as draft in My KDP books" : "حفظ كمسودة في كتبي (KDP)")}</button>
      </div>
    </div> : null}
  </section>;
}
