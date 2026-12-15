import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { getBookShowcaseCollections } from "@/lib/book-engagement";
export const dynamic="force-dynamic";
export default async function AdminBookHighlights() {
 if(!(await isAdminAuthenticated()))redirect("/admin/login");
 const locale=await getLocale();const en=locale==="en";const collections=await getBookShowcaseCollections();
 const groups=[
  {title:en?"My books · top 5 by engagement":"كتبي · أفضل 5 حسب التفاعل",items:collections.ownFeatured},
  {title:en?"My books · 5 recently added":"كتبي · 5 كتب أضيفت مؤخراً",items:collections.ownRecent},
  {title:en?"Amazon books · top 5 by engagement":"كتب العمولة · أفضل 5 حسب التفاعل",items:collections.affiliateFeatured},
  {title:en?"Amazon books · 5 recently added":"كتب العمولة · 5 كتب أضيفت مؤخراً",items:collections.affiliateRecent}
 ];
 return <main className="container section">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="kicker">ADMIN / AUTOMATIC BOOK RANKING</p><h1 className="title mt-3">{en?"Automatic book ranking":"الترتيب التلقائي للكتب"}</h1><p className="mt-2 text-sm leading-7 text-[var(--muted)]">{en?"No manual selection or priority saving is needed. Public lists update from the last 30 days of views and Amazon clicks.":"لا تحتاج إلى اختيار الكتب أو حفظ الأولويات يدوياً. تتحدث القوائم العامة تلقائياً وفق المشاهدات ونقرات أمازون خلال آخر 30 يوماً."}</p></div><Link href="/admin" className="btn btn-outline">{en?"Back to dashboard":"العودة للوحة الإدارة"}</Link></div>
  <div className="mt-8 grid gap-8">{groups.map(group=><section key={group.title}><h2 className="mb-4 text-xl font-bold">{group.title}</h2>{group.items.length?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{group.items.map(item=><article key={item.source+"-"+item.slug} className="rounded-xl border border-[var(--line)] bg-white p-3"><div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-[#eee2ce] p-2">{item.image_url?<img src={item.image_url} alt={item.title} className="h-full w-full object-contain"/>:<span className="font-black">MO</span>}</div><h3 className="mt-3 font-bold">{item.title}</h3><p className="mt-2 text-xs text-[var(--muted)]">{item.views} {en?"views":"مشاهدة"} · {item.clicks} {en?"clicks":"نقرة"}</p></article>)}</div>:<p className="rounded-xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)]">{en?"No published books in this group yet.":"لا توجد كتب منشورة في هذه القائمة حالياً."}</p>}</section>)}</div>
 </main>;
}
