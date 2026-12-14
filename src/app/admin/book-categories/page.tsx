import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import {
  listBookCategories,
  listAdminBookCategoryTargets,
  listProductBookCategoryIds,
  listAffiliateBookCategoryIds,
} from "@/lib/book-categories";
import { createBookCategoryAction, updateBookCategoryAction, assignBookCategoriesAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminBookCategoriesPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale = await getLocale();
  const en = locale === "en";
  const [categories, targets, params] = await Promise.all([listBookCategories(false), listAdminBookCategoryTargets(), searchParams]);
  const parents = categories.filter(category => !category.parent_id);
  const assignments = await Promise.all(targets.map(async target => ({
    ...target,
    categoryIds: target.source === "own"
      ? await listProductBookCategoryIds(target.id)
      : await listAffiliateBookCategoryIds(target.id),
  })));
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="kicker">ADMIN / BOOK TAXONOMY</p><h1 className="title mt-3">{en ? "Book categories" : "تصنيفات الكتب"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en ? "Manage the shared category tree and assign multiple categories to each book." : "إدارة التصنيفات المشتركة وإسناد أكثر من تصنيف لكل كتاب."}</p></div>
      <Link href="/admin" className="btn btn-outline">{en ? "Back to dashboard" : "العودة للوحة الإدارة"}</Link>
    </div>
    {params.message ? <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{params.message === "created" ? (en ? "Category created." : "تم إنشاء التصنيف.") : params.message === "updated" ? (en ? "Category updated." : "تم تحديث التصنيف.") : (en ? "Book categories saved." : "تم حفظ تصنيفات الكتاب.")}</p> : null}
    {params.error ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{en ? "Could not save. Check the fields, slug uniqueness, and parent selection." : "تعذر الحفظ. راجع الحقول وتأكد من عدم تكرار الرابط وصحة التصنيف الرئيسي."}</p> : null}
    <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-5">
      <h2 className="text-xl font-bold">{en ? "Add a category" : "إضافة تصنيف"}</h2>
      <form action={createBookCategoryAction} className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm font-semibold">{en ? "English name" : "الاسم بالإنجليزية"}<input required name="name_en" maxLength={100} className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="text-sm font-semibold">Slug<input required name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="creative-writing" className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="text-sm font-semibold">{en ? "Parent category (optional)" : "التصنيف الرئيسي (اختياري)"}<select name="parent_id" className="mt-1 w-full rounded-lg border p-3"><option value="">{en ? "Main category" : "تصنيف رئيسي"}</option>{parents.map(item => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></label>
        <label className="text-sm font-semibold">{en ? "Display order" : "ترتيب العرض"}<input name="sort_order" type="number" defaultValue="100" className="mt-1 w-full rounded-lg border p-3" /></label>
        <label className="text-sm font-semibold md:col-span-2">{en ? "SEO description (optional)" : "وصف SEO (اختياري)"}<textarea name="description_en" maxLength={500} rows={2} className="mt-1 w-full rounded-lg border p-3" /></label>
        <button className="btn btn-dark md:col-span-2" type="submit">{en ? "Create category" : "إنشاء التصنيف"}</button>
      </form>
    </section>
    <section className="mt-8">
      <h2 className="text-xl font-bold">{en ? "Category tree" : "شجرة التصنيفات"} ({categories.length})</h2>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {categories.map(category => <form key={category.id} action={updateBookCategoryAction} className="rounded-xl border border-[var(--line)] bg-white p-4">
          <input type="hidden" name="id" value={category.id} />
          <div className="mb-3 flex items-center justify-between gap-2"><span className="text-xs text-[var(--muted)]">{category.parent_name_en ? category.parent_name_en + " / " : "Main category / "}{category.slug}</span><span className="text-xs">{category.is_active ? (en ? "Active" : "نشط") : (en ? "Hidden" : "مخفي")}</span></div>
          <label className="block text-sm font-semibold">{en ? "Name" : "الاسم"}<input required name="name_en" defaultValue={category.name_en} maxLength={100} className="mt-1 w-full rounded-lg border p-2" /></label>
          <label className="mt-2 block text-sm font-semibold">{en ? "Parent" : "التصنيف الرئيسي"}<select name="parent_id" defaultValue={category.parent_id || ""} className="mt-1 w-full rounded-lg border p-2"><option value="">{en ? "Main category" : "تصنيف رئيسي"}</option>{parents.filter(item => item.id !== category.id).map(item => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></label>
          <label className="mt-2 block text-sm font-semibold">{en ? "SEO description" : "وصف SEO"}<textarea name="description_en" defaultValue={category.description_en || ""} maxLength={500} rows={2} className="mt-1 w-full rounded-lg border p-2" /></label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><label className="text-sm">{en ? "Order" : "الترتيب"} <input name="sort_order" type="number" defaultValue={category.sort_order} className="ml-2 w-20 rounded-lg border p-2" /></label><label className="text-sm"><input type="checkbox" name="is_active" value="true" defaultChecked={category.is_active} className="mr-2" />{en ? "Visible" : "ظاهر"}</label><button className="btn btn-outline" type="submit">{en ? "Save" : "حفظ"}</button></div>
        </form>)}
      </div>
    </section>
    <section className="mt-10">
      <h2 className="text-xl font-bold">{en ? "Assign categories to books" : "إسناد التصنيفات للكتب"}</h2>
      <p className="mt-2 text-sm text-[var(--muted)]">{en ? "Own books and Amazon affiliate books remain in separate sections. Select any number of categories for each book." : "تبقى الكتب الخاصة وكتب أمازون في قسمين منفصلين. يمكنك اختيار أي عدد من التصنيفات لكل كتاب."}</p>
      <div className="mt-4 grid gap-4">
        {assignments.map(book => <form key={book.source + book.id} action={assignBookCategoriesAction} className="rounded-xl border border-[var(--line)] bg-white p-4">
          <input type="hidden" name="book_id" value={book.id} /><input type="hidden" name="source" value={book.source} />
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{book.title}</h3><span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs">{book.source === "own" ? (en ? "My KDP book" : "كتاب خاص") : (en ? "Amazon affiliate" : "كتاب عمولة")}</span></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map(category => <label key={category.id} className="flex items-center gap-2 rounded-lg border border-[var(--line)] p-2 text-sm"><input type="checkbox" name="category_ids" value={category.id} defaultChecked={book.categoryIds.includes(category.id)} /><span>{category.parent_name_en ? category.parent_name_en + " / " : ""}{category.name_en}{!category.is_active ? " (hidden)" : ""}</span></label>)}
          </div>
          <button className="btn btn-dark mt-4" type="submit">{en ? "Save book categories" : "حفظ تصنيفات الكتاب"}</button>
        </form>)}
      </div>
    </section>
  </main>;
}
