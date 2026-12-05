import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listAdminProducts } from "@/lib/products";
import { changeProductStatusAction, createProductAction, logoutAction, updateProductAction } from "./actions";
import { ImageUploadField } from "@/components/image-upload-field";
import { getLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";
export async function generateMetadata(){return {title:(await getLocale())==="en"?"Product Management":"إدارة المنتجات"};}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ created?: string; updated?: string; error?: string }> }) {
  const locale=await getLocale(); const en=locale==="en";
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const [products, params] = await Promise.all([listAdminProducts(), searchParams]);
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="kicker">PRIVATE WORKSPACE</p><h1 className="title mt-3">{en?"Product management":"إدارة المنتجات"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en?"Add products as drafts, then review their details before publishing.":"أضف منتجات جديدة كمسودات، ثم راجع بياناتها قبل نشرها."}</p></div>
      <form action={logoutAction}><button className="btn btn-outline" type="submit">{en?"Sign out":"تسجيل الخروج"}</button></form>
    </div>
    {params.created ? <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Product draft created successfully.":"تم إنشاء المنتج كمسودة بنجاح."}</p> : null}
    {params.updated ? <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Product status updated.":"تم تحديث حالة المنتج."}</p> : null}{params.error ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{params.error === "publish" ? (en?"This draft cannot be published yet. Add a valid Amazon product URL and upload at least one HTTPS image, then try again.":"لا يمكن نشر هذه المسودة بعد. أضف رابط منتج Amazon صالحاً وارفع صورة واحدة على الأقل، ثم حاول النشر مجدداً.") : (en?"The action failed. Check the product fields and try again.":"تعذر تنفيذ العملية. راجع بيانات المنتج وحاول مرة أخرى.")}</p> : null}
    <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h2 className="text-xl font-black">{en?"Current products":"المنتجات الحالية"} ({products.length})</h2>
        <div className="mt-5 space-y-3">{products.length ? products.map(p => <article key={p.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface)] p-4"><div><h3 className="font-bold">{en?(p.title_en || p.title):p.title}</h3><p className="mt-1 text-xs text-[var(--muted)]" dir="ltr">{p.slug} · {p.brand_slug}</p></div><div className="flex items-center gap-3"><Link href={`/admin/preview/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs font-bold underline">{en?"Preview":"معاينة"}</Link><span className="rounded-full bg-white px-3 py-1 text-xs">{p.status === "published" ? (en ? "Published" : "منشور") : (en ? "Draft" : "مسودة")}</span><form action={changeProductStatusAction}><input type="hidden" name="slug" value={p.slug}/><input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"}/><button className="text-xs font-bold underline" type="submit">{p.status === "published" ? (en ? "Unpublish" : "إلغاء النشر") : (en ? "Publish" : "نشر")}</button></form></div><details className="mt-3 w-full basis-full"><summary className="cursor-pointer text-sm font-bold text-[var(--brand)]">{en?"Edit product details":"تعديل بيانات المنتج"}</summary><form action={updateProductAction} className="mt-3 grid gap-3"><input type="hidden" name="slug" value={p.slug}/><label className="text-xs font-bold">{en?"Product title (Arabic)":"اسم المنتج بالعربية"}<input name="title" required maxLength={180} defaultValue={p.title} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2 text-sm"/></label><label className="text-xs font-bold">Product title in English<input name="title_en" maxLength={180} defaultValue={p.title_en || ""} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2 text-sm"/></label><label className="text-xs font-bold">{en?"Description (Arabic)":"الوصف بالعربية"}<textarea name="description" maxLength={600} rows={3} defaultValue={p.short_description} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2 text-sm"/></label><label className="text-xs font-bold">Description in English<textarea name="description_en" maxLength={600} rows={3} defaultValue={p.short_description_en || ""} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2 text-sm"/></label><label className="text-xs font-bold">{en?"Amazon URL":"رابط Amazon"}<input name="amazon_url" type="url" defaultValue={p.amazon_url || ""} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2 text-sm"/></label><div className="text-xs font-bold">{en?"Manage product images":"إدارة صور المنتج"}<ImageUploadField initialUrls={p.image_urls} locale={locale}/></div><button className="btn btn-dark" type="submit">{en?"Save changes":"حفظ التعديلات"}</button></form></details></article>) : <p className="text-sm text-[var(--muted)]">{en?"No products yet.":"لا توجد منتجات بعد."}</p>}</div>
      </div>
      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h2 className="text-xl font-black">{en?"Add a new product":"إضافة منتج جديد"}</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{en?"Products are always saved as drafts at this stage and will not appear publicly until published.":"سيُحفظ المنتج كمسودة دائماً في هذه المرحلة، ولن يظهر للزوار تلقائياً."}</p>
        <form action={createProductAction} className="mt-5 space-y-4">
          <label className="block text-sm font-bold">{en?"Product title (Arabic)":"اسم المنتج بالعربية"}<input name="title" maxLength={180} className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
          <label className="block text-sm font-bold">Product title in English<input name="title_en" maxLength={180} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label><p className="-mt-2 text-xs text-[var(--muted)]">{en?"Enter the title in Arabic, English, or both. At least one is required.":"يمكنك كتابة الاسم بالعربية أو الإنجليزية أو باللغتين معاً. يكفي إدخال لغة واحدة على الأقل."}</p>
          <label className="block text-sm font-bold">{en?"Product page address (URL slug)":"معرّف رابط صفحة المنتج (Slug)"}<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="my-new-product" dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /><span className="mt-1 block text-xs font-normal text-[var(--muted)]">{en?"The short English text at the end of the product page URL. Use lowercase letters, numbers, and hyphens only. Example: journey-to-success":"كلمات إنجليزية قصيرة تظهر في نهاية رابط صفحة المنتج. استخدم أحرفاً إنجليزية صغيرة وأرقاماً وشرطة فقط. مثال: journey-to-success"}</span></label>
          <label className="block text-sm font-bold">{en?"Brand":"العلامة"}<select name="brand" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3"><option value="teeloom">TeeLoom – تيشيرت</option><option value="mohand-osman">Mohand Osman – كتاب</option></select></label>
          <label className="block text-sm font-bold">{en?"Short description (Arabic)":"نبذة قصيرة بالعربية"}<textarea name="description" maxLength={600} rows={3} className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
          <label className="block text-sm font-bold">Description in English<textarea name="description_en" maxLength={600} rows={3} dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
          <label className="block text-sm font-bold">{en?"Amazon product URL (optional for drafts)":"رابط المنتج على Amazon (اختياري للمسودة)"}<input name="amazon_url" type="url" placeholder="https://www.amazon.com/..." dir="ltr" className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
          <div className="block text-sm font-bold">{en?"Product images":"صور المنتج"} <ImageUploadField locale={locale}/></div>
          <button className="btn btn-dark w-full" type="submit">{en?"Save as draft":"حفظ كمسودة"}</button>
        </form>
      </div>
    </section>
  </main>;
}
