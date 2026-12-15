import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { listAdminBookHighlights } from "@/lib/book-engagement";
import { saveBookHighlightAction } from "./actions";

export const dynamic="force-dynamic";

export default async function AdminBookHighlights({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale=await getLocale(); const en=locale==="en";
  const [books,params]=await Promise.all([listAdminBookHighlights(),searchParams]);
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="kicker">ADMIN / HOMEPAGE BOOKS</p><h1 className="title mt-3">{en?"Featured books":"الكتب المميزة في الصفحة الرئيسية"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en?"Choose books to feature and set their display priority. Lower numbers appear first.":"اختر الكتب التي تريد إبرازها وحدد أولوية ظهورها. الرقم الأصغر يظهر أولاً."}</p></div>
      <Link href="/admin" className="btn btn-outline">{en?"Back to dashboard":"العودة للوحة الإدارة"}</Link>
    </div>
    {params.saved?<p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Homepage book priorities saved.":"تم حفظ اختيارات وأولويات الكتب."}</p>:null}
    {params.error?<p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{en?"Check the book and priority fields.":"راجع بيانات الكتاب وترتيب الأولوية."}</p>:null}
    <p className="mt-6 text-sm leading-7 text-[var(--muted)]">{en?"Featured books are shown separately from the automatically ranked Most Visited and Most Clicked sections. Only published books appear publicly.":"تظهر الكتب المميزة في قسم مستقل عن الأكثر زيارة والأكثر نقراً. لا تظهر للزوار إلا الكتب المنشورة."}</p>
    <div className="mt-6 grid gap-3">
      {books.map(book=><form key={book.source+"-"+book.id} action={saveBookHighlightAction} className="grid gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 sm:grid-cols-[80px_1fr_auto] sm:items-center">
        <input type="hidden" name="book_id" value={book.id}/><input type="hidden" name="source" value={book.source}/>
        <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-[#eee2ce] p-1">{book.image_url?<img src={book.image_url} alt={book.title} className="h-full w-full object-contain"/>:<span className="font-black">MO</span>}</div>
        <div><h2 className="font-bold">{book.title}</h2><p className="mt-1 text-xs text-[var(--muted)]">{book.source==="own"?(en?"My KDP book":"كتاب خاص"): (en?"Amazon affiliate book":"كتاب عمولة")} · {book.slug}</p><label className="mt-3 inline-flex items-center gap-2 text-sm"><input type="checkbox" name="featured" value="true" defaultChecked={book.featured}/>{en?"Show in Featured Books":"إظهاره ضمن الكتب المميزة"}</label></div>
        <div className="flex items-end gap-2"><label className="text-xs text-[var(--muted)]">{en?"Priority":"الأولوية"}<input type="number" min="0" max="10000" name="featured_order" defaultValue={book.featured_order} className="mt-1 w-24 rounded-lg border border-[var(--line)] p-2 text-sm"/></label><button type="submit" className="btn btn-dark">{en?"Save":"حفظ"}</button></div>
      </form>)}
    </div>
    {!books.length?<p className="mt-8 text-sm text-[var(--muted)]">{en?"No books found.":"لا توجد كتب حالياً."}</p>:null}
  </main>;
}
