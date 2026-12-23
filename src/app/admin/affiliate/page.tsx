import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { affiliateProductsEnabled, listAffiliateProducts, type AffiliateProduct } from "@/lib/affiliate";
import { getLocale } from "@/lib/locale";
import { AmazonProductCategoryFields } from "@/components/amazon-product-category-fields";
import { ImageUploadField } from "@/components/image-upload-field";
import { SavedAffiliateItemsTabs } from "@/components/saved-affiliate-items-tabs";
import { SavedAffiliateStatusTabs } from "@/components/saved-affiliate-status-tabs";
import { AffiliateCreationTabs } from "@/components/affiliate-creation-tabs";
import { createAffiliateProductAction, updateAffiliateProductAction, changeAffiliateProductStatusAction, deleteAffiliateProductAction } from "./actions";

export const dynamic="force-dynamic";
export const maxDuration=60;

function formatCheckedDate(value: string | Date | null | undefined): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0,10);
  return typeof value === "string" ? value.slice(0,10) : "";
}
export async function generateMetadata(){return {title:(await getLocale())==="en"?"Affiliate products management":"إدارة التسويق بالعمولة"};}
export default async function AffiliateAdmin({searchParams}:{searchParams:Promise<{created?:string;updated?:string;deleted?:string;error?:string}>}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale=await getLocale(); const en=locale==="en";
  const [books,products,params]=await Promise.all([listAffiliateProducts("books",false),listAffiliateProducts("products",false),searchParams]);
  const all=[...books,...products];
  const errors:Record<string,string> = en ? {
    validation:"Check the required title, slug, Amazon URL, and HTTPS image URL.",
    invalid_category:"Choose a valid main category and matching subcategory before saving or publishing.",
    title_image:"Add a product title and an HTTPS product image before publishing.",
    duplicate:"This slug is already in use. Choose a different one.",
    save:"The affiliate product could not be saved. Check the Amazon link and try again.",
    migration_pending:"The Amazon quality-metrics database migration has not been applied yet. Existing records remain available, but product create/edit/publish needs the migration.",
    publish:"Add your Amazon Associates affiliate URL before publishing.",
    locked:"Amazon Products publishing is locked until the separate Associates approval and tracking tag are configured.",
    tag:"Set AMAZON_ASSOCIATES_TAG in Vercel before publishing Amazon Books.",
    rating:"Amazon Products require a rating of at least 4.4.", monthly_bought:"Amazon Products require at least 1,000 bought in the past month.", category_limit:"A main category can contain no more than five published products.",
    delete:"The affiliate product could not be deleted."
  } : {
    validation:"راجع العنوان المطلوب ومعرّف الرابط ورابط أمازون ورابط الصورة الآمن HTTPS.",
    invalid_category:"اختر فئة رئيسية وقسمًا فرعيًا معتمدين ومتوافقين قبل الحفظ أو النشر.",
    title_image:"أضف عنوان المنتج ورابط صورة HTTPS قبل النشر.",
    duplicate:"معرّف الرابط مستخدم بالفعل. اختر معرّفًا آخر.",
    save:"تعذر حفظ منتج العمولة. راجع رابط أمازون وحاول مجددًا.",
    migration_pending:"ترحيل أعمدة جودة منتجات أمازون لم يُطبّق على قاعدة البيانات بعد. ستظل السجلات الحالية متاحة، لكن إنشاء المنتجات أو تعديلها أو نشرها يحتاج إلى تطبيق الترحيل.",
    publish:"أضف رابط العمولة الخاص بك قبل النشر.",
    locked:"نشر Amazon Products متوقف حتى قبول البرنامج الآخر وإعداد معرّف التتبع.",
    tag:"أضف AMAZON_ASSOCIATES_TAG في Vercel قبل نشر كتب العمولة.",
    rating:"يشترط أن يكون تقييم المنتج 4.4 من 5 على الأقل.", monthly_bought:"يشترط ظهور 1,000 عملية شراء على الأقل خلال الشهر الماضي.", category_limit:"الحد الأقصى خمسة منتجات منشورة في الفئة الرئيسية الواحدة.",
    delete:"تعذر حذف منتج العمولة."
  };
  const productsEnabled=affiliateProductsEnabled();
  const renderSavedItem=(item:AffiliateProduct)=><article key={item.id} className="rounded-2xl border border-[var(--line)] bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-[var(--muted)]">{item.section==="books"?"Amazon Books":"Amazon Products"} · {item.marketplace}</p><h3 className="mt-1 font-bold">{en?(item.title_en || (item.title.startsWith("__pending__") ? "Details pending" : item.title)):(item.title.startsWith("__pending__") ? "بيانات غير مكتملة" : item.title)}</h3><p className="mt-1 text-xs text-[var(--muted)]" dir="ltr">{item.slug} {item.asin? "· ASIN "+item.asin:""}</p>{item.section==="products"?<p className="mt-2 text-xs text-[var(--muted)]">{en?"Rating":"التقييم"}: {item.amazon_rating??"—"} · {en?"Reviews":"المراجعات"}: {item.amazon_review_count??"—"} · {en?"Bought/month":"مشتريات الشهر"}: {item.amazon_monthly_bought??"—"} · {en?"Checked":"تاريخ التحقق"}: {formatCheckedDate(item.amazon_data_checked_at)??"—"}</p>:null}</div><span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs">{item.status==="published"?(en?"Published":"منشور"):(en?"Draft":"مسودة")}</span></div><details className="mt-4"><summary className="cursor-pointer text-sm font-bold">{en?"Edit details":"تعديل البيانات"}</summary>{form(item.section,item)}</details>{item.seo_metadata?<details className="mt-3 rounded-lg border border-[var(--line)] p-3"><summary className="cursor-pointer text-sm font-bold">{en?"Saved SEO metadata":"بيانات SEO المحفوظة"}</summary><div className="mt-3 grid gap-3 text-sm"><div><p className="font-bold">English</p><p>{item.seo_metadata.en.title}</p><p className="text-[var(--muted)]">{item.seo_metadata.en.description}</p><p className="text-xs text-[var(--muted)]">{item.seo_metadata.en.keywords.join(", ")}</p></div><div><p className="font-bold">العربية</p><p>{item.seo_metadata.ar.title}</p><p className="text-[var(--muted)]">{item.seo_metadata.ar.description}</p><p className="text-xs text-[var(--muted)]">{item.seo_metadata.ar.keywords.join("، ")}</p></div></div></details>:null}<div className="mt-4 flex flex-wrap gap-3"><form action={changeAffiliateProductStatusAction}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value={item.status==="published"?"draft":"published"}/><button className="text-sm font-bold underline" type="submit">{item.status==="published"?(en?"Unpublish":"إلغاء النشر"):(en?"Publish":"نشر")}</button></form><form action={deleteAffiliateProductAction}><input type="hidden" name="id" value={item.id}/><button className="text-sm font-bold text-red-700 underline" type="submit">{en?"Delete":"حذف"}</button></form>{item.image_url?<a href={item.image_url} target="_blank" rel="noreferrer" className="text-sm underline">{en?"View image":"عرض الصورة"}</a>:null}</div></article>;
  const renderStatusTabs=(items:AffiliateProduct[])=>{
    const published=items.filter(item=>item.status==="published");
    const drafts=items.filter(item=>item.status!=="published");
    const renderList=(list:AffiliateProduct[],empty:string)=><div className="grid gap-4 lg:grid-cols-2">{list.map(item=>renderSavedItem(item))}{list.length===0?<p className="rounded-xl bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">{empty}</p>:null}</div>;
    return <SavedAffiliateStatusTabs publishedCount={published.length} draftCount={drafts.length} publishedContent={renderList(published,en?"No published items in this category.":"لا توجد منتجات منشورة في هذا التصنيف.")} draftContent={renderList(drafts,en?"No unpublished items in this category.":"لا توجد منتجات غير منشورة في هذا التصنيف.")} locale={locale}/>;
  };
  const form=(section:"books"|"products",item?:AffiliateProduct)=><form action={item?updateAffiliateProductAction:createAffiliateProductAction} className="mt-4 grid gap-3 rounded-xl border border-[var(--line)] p-4">
    {item?<input type="hidden" name="id" value={item.id}/>:null}
    <input type="hidden" name="section" value={section}/>
    <label className="text-sm font-bold">{en?"Title (Arabic)":"العنوان بالعربية"}<input name="title" defaultValue={item?.title?.startsWith("__pending__") ? "" : item?.title||""} maxLength={180} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <label className="text-sm font-bold">{en?"Title (English)":"العنوان بالإنجليزية"}<input name="title_en" defaultValue={item?.title_en||""} maxLength={180} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <label className="text-sm font-bold">{en?"URL slug":"معرّف الرابط"}<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={item?.title?.startsWith("__pending__") ? "" : item?.slug||""} placeholder="example-product" dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <label className="text-sm font-bold">{en?"Public Amazon source URL (fetch data only)":"رابط أمازون العام (لجلب البيانات فقط)"}<input name="amazon_url" required={!item} type="url" defaultValue={item?.amazon_url||""} placeholder="https://www.amazon.com/dp/..." dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/><span className="mt-1 block text-xs font-normal text-[var(--muted)]">{en?"Used only during initial creation or optional metadata refresh. Kept privately for metadata extraction; visitors use only your affiliate URL.":"يُستخدم عند إنشاء المنتج أو تحديث بياناته فقط، ويظل محفوظاً داخلياً لاستخراج التصنيف والبيانات؛ الزوار يستخدمون رابط العمولة فقط."}</span></label>
    <label className="text-sm font-bold">{en?"Your Amazon Associates affiliate URL (visitor click destination)":"رابط العمولة الخاص بك (الرابط الذي سيضغط عليه الزوار)"}<input name="affiliate_url" type="url" defaultValue={item?.affiliate_url||""} placeholder="https://www.amazon.com/dp/...?tag=yourtag-20" dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/><span className="mt-1 block text-xs font-normal text-[var(--muted)]">{en?"This exact URL is used by the visitor-facing button. Required before publishing.":"هذا هو الرابط الذي سيستخدمه زر الزوار حرفيًا. مطلوب قبل النشر."}</span></label>
    <label className="text-sm font-bold">{en?"Author":"اسم المؤلف"}<input name="author" maxLength={180} defaultValue={item?.author||""} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <p className="rounded-lg bg-[var(--surface)] p-3 text-xs leading-6 text-[var(--muted)]">{en?"Automatic book classification: after saving, the system checks Amazon page categories when accessible; otherwise it analyzes the title, author and description. Review or adjust the unified categories in Book Categories management.":"التصنيف التلقائي للكتب: بعد الحفظ يحاول النظام قراءة تصنيفات صفحة أمازون، وإذا تعذر ذلك يحلل العنوان والمؤلف والوصف. يمكنك مراجعة التصنيفات الموحدة وتعديلها من صفحة إدارة تصنيفات الكتب."}</p>{section==="products"?<AmazonProductCategoryFields initialCategory={item?.category||""} initialSubcategory={item?.subcategory||""} locale={locale}/>:<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">{en?"Legacy category (optional)":"التصنيف القديم (اختياري)"}<input name="category" defaultValue={item?.category||""} maxLength={100} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label><label className="text-sm font-bold">{en?"Legacy subcategory (optional)":"التصنيف الفرعي القديم (اختياري)"}<input name="subcategory" defaultValue={item?.subcategory||""} maxLength={100} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label></div>}
    {section==="products"?<section className="rounded-xl border border-[var(--line)] p-4"><h3 className="font-black">{en?"Amazon quality signals":"مؤشرات جودة المنتج على أمازون"}</h3><p className="mt-1 text-xs text-[var(--muted)]">{en?"Enter values exactly as shown on Amazon and record the date checked. Rating must be 4.4+ and monthly bought 1,000+ to publish; prefer 5,000+ monthly bought and 500+ reviews (1,000+ is stronger).":"أدخل الأرقام كما تظهر في أمازون وسجّل تاريخ التحقق. يشترط للنشر تقييم 4.4 فأعلى و1,000+ عملية شراء خلال الشهر؛ والأفضل 5,000+ مشتري شهريًا و500+ مراجعة، و1,000+ مراجعة أقوى."}</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">{en?"Amazon rating (0–5)":"تقييم أمازون (0–5)"}<input name="amazon_rating" type="number" min="0" max="5" step="0.1" defaultValue={item?.amazon_rating??""} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label><label className="text-sm font-bold">{en?"Review count":"عدد المراجعات"}<input name="amazon_review_count" type="number" min="0" step="1" defaultValue={item?.amazon_review_count??""} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label><label className="text-sm font-bold">{en?"Bought in past month":"عدد المشترين خلال الشهر الماضي"}<input name="amazon_monthly_bought" type="number" min="0" step="1" defaultValue={item?.amazon_monthly_bought??""} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label><label className="text-sm font-bold">{en?"Date checked on Amazon":"تاريخ التحقق من أمازون"}<input name="amazon_data_checked_at" type="date" defaultValue={formatCheckedDate(item?.amazon_data_checked_at)||""} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label></div></section>:null}
    <label className="text-sm font-bold">{en?"Description (Arabic)":"الوصف بالعربية"}<textarea name="description" defaultValue={item?.description||""} rows={3} maxLength={5000} className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <label className="text-sm font-bold">{en?"Description (English)":"الوصف بالإنجليزية"}<textarea name="description_en" defaultValue={item?.description_en||""} rows={3} maxLength={5000} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-3"/></label>
    <section className="rounded-xl border border-[var(--line)] p-4"><h3 className="font-black">{en?"SEO metadata (Arabic and English)":"بيانات SEO (بالعربية والإنجليزية)"}</h3>
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <div className="grid gap-2"><p className="text-sm font-bold">English SEO</p>
        <label className="text-xs font-semibold">SEO title<input name="seo_en_title" defaultValue={item?.seo_metadata?.en.title||""} maxLength={180} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">Meta description<textarea name="seo_en_description" defaultValue={item?.seo_metadata?.en.description||""} maxLength={320} rows={2} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">Keywords (comma separated)<textarea name="seo_en_keywords" defaultValue={item?.seo_metadata?.en.keywords.join(", ")||""} rows={2} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">Image alt<input name="seo_en_alt" defaultValue={item?.seo_metadata?.en.imageAlt||""} dir="ltr" className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
      </div>
      <div className="grid gap-2"><p className="text-sm font-bold">SEO العربية</p>
        <label className="text-xs font-semibold">عنوان SEO<input name="seo_ar_title" defaultValue={item?.seo_metadata?.ar.title||""} maxLength={180} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">وصف SEO<textarea name="seo_ar_description" defaultValue={item?.seo_metadata?.ar.description||""} maxLength={320} rows={2} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">الكلمات المفتاحية (افصل بينها بفاصلة)<textarea name="seo_ar_keywords" defaultValue={item?.seo_metadata?.ar.keywords.join(", ")||""} rows={2} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
        <label className="text-xs font-semibold">النص البديل للصورة<input name="seo_ar_alt" defaultValue={item?.seo_metadata?.ar.imageAlt||""} className="mt-1 w-full rounded-lg border border-[var(--line)] p-2"/></label>
      </div>
    </div></section>
    <div className="text-sm font-bold">{en?"Product cover/image":"صورة المنتج أو الغلاف"}<ImageUploadField initialUrls={item?.image_url?[item.image_url]:[]} locale={locale} multiple={false} name="image_urls" hint={en?"Upload one image.":"ارفع صورة واحدة للمنتج."}/></div>
    <button className="btn btn-dark w-full" type="submit">{item?(en?"Save changes":"حفظ التعديلات"):(en?"Save as draft":"حفظ كمسودة")}</button>
  </form>;
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="kicker">AMAZON / AFFILIATE</p><h1 className="title mt-3">{en?"Affiliate management":"إدارة التسويق بالعمولة"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en?"Manage affiliate books and products separately from your own catalog.":"إدارة كتب ومنتجات العمولة بشكل مستقل عن منتجاتك وكتبك الخاصة."}</p></div><Link href="/admin/earnings" className="btn btn-orange">{en?"Earnings & balances":"الأرباح والأرصدة"}</Link><Link href="/admin" className="btn btn-outline">{en?"Back to admin":"العودة إلى لوحة الإدارة"}</Link></div>
    {params.created?<p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Draft saved.":"تم حفظ المنتج كمسودة."}</p>:null}
    {params.updated?<p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Affiliate product updated.":"تم تحديث منتج العمولة."}</p>:null}
    {params.deleted?<p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Affiliate product deleted.":"تم حذف منتج العمولة."}</p>:null}
    {params.error?<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error]||(en?"The action failed.":"تعذر تنفيذ العملية.")}</p>:null}
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Amazon Books</h2><span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-800">{en?"Books program":"برنامج الكتب"}</span></div><p className="mt-2 text-sm text-[var(--muted)]">{en?"Create book drafts now. Publishing requires your Books Associates tracking tag.":"أضف كتب العمولة كمسودات الآن. النشر يتطلب معرّف تتبع برنامج الكتب."}</p><p className="mt-2 text-xs text-[var(--muted)]">{en?"Drafts":"المسودات"}: {books.filter(p=>p.status==="draft").length} · {en?"Published":"المنشورة"}: {books.filter(p=>p.status==="published").length}</p></section>
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Amazon Products</h2><span className={productsEnabled?"rounded-full bg-green-100 px-3 py-1 text-xs text-green-800":"rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-900"}>{productsEnabled?(en?"Enabled":"مفعّل"):(en?"Coming soon":"قريبًا")}</span></div><p className="mt-2 text-sm text-[var(--muted)]">{en?"Save product drafts and organize them by category. Publishing stays locked until approval and configuration.":"احفظ المنتجات كمسودات ونظّمها حسب التصنيف. يظل النشر مقفلاً حتى القبول والإعداد."}</p><p className="mt-2 text-xs text-[var(--muted)]">{en?"Drafts":"المسودات"}: {products.filter(p=>p.status==="draft").length} · {en?"Published":"المنشورة"}: {products.filter(p=>p.status==="published").length}</p></section>
    </div>
    <AffiliateCreationTabs locale={locale} booksContent={<><h2 className="text-xl font-black">{en?"Add an affiliate book":"إضافة كتاب عمولة"}</h2>{form("books")}</>} productsContent={<><h2 className="text-xl font-black">{en?"Add an Amazon product":"إضافة منتج أمازون"}</h2>{form("products")}</>} savedContent={
      <SavedAffiliateItemsTabs
        title={en?"Saved affiliate items":"المنتجات المحفوظة" }
        total={all.length}
        tabs={[
          { id: "books", label: en ? "Books" : "الكتب", count: books.length, content: renderStatusTabs(books) },
          { id: "women", label: en ? "Women’s Products" : "منتجات النساء", count: products.filter(item=>item.category==="women").length, content: renderStatusTabs(products.filter(item=>item.category==="women")) },
          { id: "kitchen", label: en ? "Kitchen" : "المطبخ", count: products.filter(item=>item.category==="kitchen").length, content: renderStatusTabs(products.filter(item=>item.category==="kitchen")) },
          { id: "electronics", label: en ? "Electronics" : "الإلكترونيات", count: products.filter(item=>item.category==="electronics").length, content: renderStatusTabs(products.filter(item=>item.category==="electronics")) },
          { id: "miscellaneous", label: en ? "Miscellaneous" : "متنوعات", count: products.filter(item=>item.category==="miscellaneous").length, content: renderStatusTabs(products.filter(item=>item.category==="miscellaneous")) }
        ]}
      />
    } />  </main>;
}
