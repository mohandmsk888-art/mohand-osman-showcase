"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ImageUploadField } from "@/components/image-upload-field";
import type { ProductSeoMetadata } from "@/lib/products";

type ImportResult = {
  asin: string; isbn?: string; marketplace: string; sourceAmazonUrl: string; title: string; author: string; category: string;
  description: string; titleAr?: string; descriptionAr?: string; image: string; seo?: ProductSeoMetadata; aiAvailable: boolean; fetchNote: string; productType: "book" | "not_book" | "unverified"; classificationReason?: string;
  fieldsFound: { title: boolean; author: boolean; description: boolean; image: boolean };
};

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "new-book";
}

export function AmazonBookImportForm({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [amazonUrl, setAmazonUrl] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [seo, setSeo] = useState<ProductSeoMetadata | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess(""); setResult(null);
    try {
      const response = await fetch("/api/admin/book-import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amazonUrl }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تحليل رابط أمازون.");
      const imported = data as ImportResult;
      setResult(imported);
      setAffiliateUrl("");
      if (imported.productType !== "book") { setSeo(null); return; }
      setTitle(imported.title || ""); setAuthor(imported.author || "");
      setCategory(imported.category || ""); setDescription(imported.description || "");
      setTitleAr(imported.titleAr || ""); setDescriptionAr(imported.descriptionAr || "");
      setSlug(slugify(imported.title || imported.asin)); setSeo(imported.seo || null);
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحليل الرابط."); }
    finally { setBusy(false); }
  }

  async function retryGeneration() {
    if (!title.trim()) { setError(en ? "Enter the English book title first." : "أدخل عنوان الكتاب بالإنجليزية أولًا."); return; }
    setGenerating(true); setError("");
    try {
      const response = await fetch("/api/admin/book-import/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, titleAr, author, category, description, descriptionAr, slug }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذرت إعادة محاولة إنشاء المحتوى.");
      if (data.titleAr) setTitleAr(data.titleAr);
      if (data.descriptionEn) setDescription(data.descriptionEn);
      if (data.descriptionAr) setDescriptionAr(data.descriptionAr);
      if (data.seo) setSeo(data.seo as ProductSeoMetadata);
      setResult(current => current ? { ...current, aiAvailable: Boolean(data.aiAvailable), fetchNote: data.fetchNote || "" } : current);
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذرت إعادة محاولة إنشاء المحتوى.");
    } finally {
      setGenerating(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSuccess("");
    if (!title.trim()) { setError(en ? "Enter the English book title." : "أدخل عنوان الكتاب بالإنجليزية."); return; }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) { setError(en ? "The page slug must use lowercase English letters and numbers, separated by hyphens." : "يجب أن يتكون معرّف الصفحة من أحرف إنجليزية صغيرة وأرقام، وتفصل بينها شرطات."); return; }
    setSaving(true);
    try {
      const form = new FormData(event.currentTarget);
      const images = String(form.get("image_urls") || "").split(/\r?\n/).map(value => value.trim()).filter(Boolean);
      const response = await fetch("/api/admin/book-import/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, titleAr, author, category, description, descriptionAr, slug, asin: result?.asin, sourceAmazonUrl: amazonUrl, affiliateUrl, images, seo }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ المسودة.");
      setSuccess(en
        ? "The book and its Arabic/English SEO metadata were saved as an unpublished draft under Amazon affiliate books."
        : "تم حفظ الكتاب وبيانات SEO العربية والإنجليزية كمسودة ضمن كتب أمازون بالعمولة. لم يتم نشره.");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر حفظ المسودة."); }
    finally { setSaving(false); }
  }

  const seoKeywords = useMemo(() => seo?.en.keywords.join(", ") || "", [seo]);
  return <div className="mt-6 grid gap-6">
    <form onSubmit={analyze} className="rounded-2xl border border-[var(--line)] bg-white p-5">
      <label className="block text-sm font-bold">{en ? "Public Amazon product URL (for fetching data only)" : "رابط أمازون العام (لجلب البيانات فقط)"}
        <input required type="url" value={amazonUrl} onChange={event => setAmazonUrl(event.target.value)} placeholder="https://www.amazon.com/dp/..." dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" />
      </label>
      <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{en ? "This link is only used to retrieve the book details. Visitors will never use it." : "هذا الرابط مخصص لاستخراج بيانات الكتاب فقط، ولن يستخدمه الزوار عند الضغط."}</p>
      <button type="submit" disabled={busy || !amazonUrl.trim()} className="btn btn-dark mt-4 w-full">{busy ? (en ? "Reading Amazon and generating content…" : "جارٍ قراءة أمازون وإنشاء المحتوى…") : (en ? "Extract book data and generate content" : "استخراج بيانات الكتاب وإنشاء المحتوى")}</button>
    </form>

    {error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p> : null}
    {success ? <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">{success}<div className="mt-3 flex flex-wrap gap-4"><Link href="/admin?tab=affiliate-books" className="font-bold underline">{en ? "View affiliate books tab" : "عرض تبويب كتب العمولة"}</Link><Link href="/admin/affiliate" className="font-bold underline">{en ? "Manage affiliate books" : "إدارة كتب العمولة"}</Link></div></div> : null}

    {result && result.productType !== "book" ? <section role="alert" className="grid gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <h2 className="text-lg font-black">{result.productType === "not_book" ? (en ? "This is not a book" : "هذا المنتج ليس كتابًا") : (en ? "Book type could not be verified" : "تعذر التأكد من أن المنتج كتاب")}</h2>
      <p className="text-sm leading-7">{result.productType === "not_book"
        ? (en ? "The Amazon link appears to point to a product outside the Books category. No book draft was created. Please use an Amazon book product link." : "يبدو أن رابط أمازون يشير إلى منتج من خارج فئة الكتب. لم يتم إنشاء مسودة كتاب. استخدم رابط صفحة كتاب على أمازون.")
        : (en ? "Amazon did not return enough reliable information to confirm that this is a book. To avoid creating an empty or incorrect book draft, import has been stopped. Try the book's direct Amazon page URL." : "لم تُرجع أمازون معلومات موثوقة كافية للتأكد من أن هذا المنتج كتاب. أوقفنا الاستيراد لتجنب إنشاء مسودة فارغة أو غير صحيحة. جرّب الرابط المباشر لصفحة الكتاب على أمازون.")}</p>
      {result.classificationReason ? <p className="text-xs opacity-80" dir="ltr">{result.classificationReason}</p> : null}
      <p className="text-xs" dir="ltr">ASIN: {result.asin} · {result.marketplace}</p>
    </section> : null}

    {result && result.productType === "book" ? <form noValidate onSubmit={save} className="grid gap-5 rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="kicker">REVIEW BEFORE SAVING</p><h2 className="mt-2 text-xl font-black">{en ? "Review imported book details" : "مراجعة بيانات الكتاب المستخرجة"}</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-900">{en ? "Draft only" : "مسودة فقط"}</span></div>
      <p className="text-xs text-[var(--muted)]" dir="ltr">ASIN: {result.asin} · ISBN: {result.isbn || (en ? "not found" : "غير متوفر")} · {result.marketplace}</p>
      {!result.aiAvailable ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{en ? "Cloudflare AI was not available or Amazon returned limited data. You can still save this draft; complete any missing details when ready." : "الذكاء الاصطناعي غير متاح حاليًا أو أن أمازون أعادت بيانات محدودة. يمكنك حفظ المسودة الآن واستكمال أي بيانات ناقصة لاحقًا."}</p> : <p className="text-sm text-green-700">{en ? "AI content generated. Please review all fields." : "تم إنشاء المحتوى بالذكاء الاصطناعي. يرجى مراجعة جميع الحقول."}</p>}
      <button type="button" onClick={retryGeneration} disabled={generating || saving} className="w-fit rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-bold disabled:opacity-50">{generating ? (en ? "Retrying AI…" : "جارٍ إعادة المحاولة…") : (en ? "Retry AI content and SEO" : "إعادة محاولة إنشاء المحتوى وSEO")}</button>
      {!result.fieldsFound.title ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{en ? "Amazon did not provide a verifiable book title. The title field was intentionally left blank instead of using a generic Amazon page heading. Enter the exact book title manually before saving." : "لم توفر أمازون عنوانًا موثوقًا للكتاب. تركنا خانة العنوان فارغة بدلًا من استخدام عنوان عام لصفحة أمازون. أدخل عنوان الكتاب الصحيح يدويًا قبل الحفظ."}</p> : null}
      {result.fetchNote ? <p className="text-xs text-[var(--muted)]">{result.fetchNote}</p> : null}
      {result.image ? <div className="grid gap-3 rounded-xl border border-[var(--line)] p-4 sm:grid-cols-[220px_1fr] sm:items-center"><div className="mx-auto aspect-[2/3] w-full max-w-[220px] overflow-hidden rounded-lg bg-[var(--surface)]"><img src={result.image} alt={en ? "Detected book cover" : "غلاف الكتاب المستخرج"} onError={event => { event.currentTarget.style.display = "none"; }} className="h-full w-full object-cover object-center" /></div><p className="text-sm leading-7 text-[var(--muted)]">{en ? "A cover was found in a public book catalogue. It is selected automatically and will be saved with this draft. You can remove it below and upload your own KDP cover instead." : "تم العثور على الغلاف في فهرس كتب عام. تم اختياره تلقائيًا وسيُحفظ مع المسودة. يمكنك إزالته بالأسفل ورفع غلاف KDP الخاص بك بدلًا منه."}</p></div> : null}
      <label className="block text-sm font-bold">{en ? "Your Amazon Associates affiliate link (visitor destination)" : "رابط العمولة الخاص بك (رابط انتقال الزوار)"}<input type="url" value={affiliateUrl} onChange={event => setAffiliateUrl(event.target.value)} placeholder="https://www.amazon.com/dp/...?tag=yourtag-20" dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /><span className="mt-1 block text-xs font-normal text-[var(--muted)]">{en ? "This is the exact link visitors will click. Add your SiteStripe / Associates link here. After saving, the public source URL is discarded and only this affiliate URL remains as the visitor destination." : "هذا هو الرابط الذي سيضغط عليه الزوار. ضع رابط SiteStripe أو رابط Associates هنا. بعد الحفظ يُحذف رابط جلب البيانات العام، ويبقى رابط العمولة وحده لانتقال الزوار."}</span></label>
      <label className="block text-sm font-bold">{en ? "English book title" : "عنوان الكتاب بالإنجليزية"}<input required maxLength={180} value={title} onChange={event => setTitle(event.target.value)} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      <label className="block text-sm font-bold">{en ? "Arabic book title (optional)" : "عنوان الكتاب بالعربية (اختياري)"}<input maxLength={180} value={titleAr} onChange={event => setTitleAr(event.target.value)} dir="rtl" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      {!result.fieldsFound.author ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{en ? "The author could not be verified from the book catalogues. The author field is available for manual entry; we will not guess a name." : "لم نتمكن من التحقق من اسم المؤلف من فهارس الكتب. يمكنك إدخاله يدويًا في الخانة التالية، ولن نخمن اسمًا غير مؤكد."}</p> : null}
      <label className="block text-sm font-bold">{en ? "Author / Writer" : "اسم المؤلف"}<input value={author} onChange={event => setAuthor(event.target.value)} maxLength={180} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      <label className="block text-sm font-bold">{en ? "Book category (optional)" : "تصنيف الكتاب (اختياري)"}<input value={category} onChange={event => setCategory(event.target.value)} maxLength={100} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      <label className="block text-sm font-bold">{en ? "Original English description" : "الوصف الإنجليزي الأصلي"}<textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={5000} rows={6} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      <label className="block text-sm font-bold">{en ? "Arabic book description (optional)" : "الوصف بالعربية (اختياري)"}<textarea value={descriptionAr} onChange={event => setDescriptionAr(event.target.value)} maxLength={5000} rows={6} dir="rtl" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      <label className="block text-sm font-bold">{en ? "Product page slug" : "معرّف رابط صفحة الكتاب"}<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={event => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80))} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
      {seo ? <div className="rounded-xl border border-[var(--line)] p-4"><h3 className="font-black">{en ? "SEO review" : "مراجعة بيانات SEO"}</h3>
        <label className="mt-3 block text-sm font-bold">{en ? "SEO title (English)" : "عنوان SEO بالإنجليزية"}<input value={seo.en.title} onChange={event => setSeo(current => current ? {...current,en:{...current.en,title:event.target.value}} : current)} dir="ltr" maxLength={180} className="mt-2 w-full rounded-lg border border-[var(--line)] p-3" /></label>
        <label className="mt-3 block text-sm font-bold">{en ? "SEO description (English)" : "وصف SEO بالإنجليزية"}<textarea value={seo.en.description} onChange={event => setSeo(current => current ? {...current,en:{...current.en,description:event.target.value}} : current)} dir="ltr" rows={3} maxLength={320} className="mt-2 w-full rounded-lg border border-[var(--line)] p-3" /></label>
        <label className="mt-3 block text-sm font-bold">{en ? "SEO keywords (English)" : "الكلمات المفتاحية SEO بالإنجليزية"}<textarea value={seoKeywords} onChange={event => setSeo(current => current ? {...current,en:{...current.en,keywords:event.target.value.split(",").map(item=>item.trim()).filter(Boolean)}} : current)} dir="ltr" rows={3} className="mt-2 w-full rounded-lg border border-[var(--line)] p-3" /></label>
        <details className="mt-4"><summary className="cursor-pointer text-sm font-bold">{en ? "View Arabic SEO" : "عرض SEO بالعربية"}</summary><div className="mt-3 grid gap-3"><p className="text-sm font-bold">{seo.ar.title}</p><p className="text-sm">{seo.ar.description}</p><p className="text-xs text-[var(--muted)]">{seo.ar.keywords.join("، ")}</p></div></details>
      </div> : <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{en ? "SEO could not be generated now. A basic bilingual SEO set will be created locally when you save the draft." : "تعذر تجهيز SEO الآن. سيتم إنشاء بيانات SEO أساسية بالعربية والإنجليزية محليًا عند حفظ المسودة."}</p>}
      <div><h3 className="font-black">{en ? "Book cover image" : "صورة غلاف الكتاب"}</h3><ImageUploadField key={result.asin} locale={locale} initialUrls={result.image ? [result.image] : []} multiple={false} name="image_urls" hint={en ? "The detected cover is preselected. Remove it to replace it with your own KDP cover, or upload a different cover." : "الغلاف المستخرج محدد تلقائيًا. أزله لاستبداله بغلاف KDP الخاص بك، أو ارفع غلافًا آخر."} /></div>
      <button type="submit" disabled={saving || generating} className="btn btn-dark w-full">{saving ? (en ? "Saving draft…" : "جارٍ حفظ المسودة…") : (en ? "Save as draft for review" : "حفظ كمسودة للمراجعة")}</button>
      <p className="text-center text-xs text-[var(--muted)]">{en ? "Nothing is published automatically. You remain in control of publishing." : "لن يتم نشر أي شيء تلقائيًا. أنت وحدك تتحكم في النشر."}</p>
    </form> : null}
  </div>;
}
