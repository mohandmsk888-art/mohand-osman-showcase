import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { listEarningsImports, type EarningsImport, type EarningsSource } from "@/lib/amazon-earnings";
import { importAmazonEarningsAction } from "./actions";

export const dynamic="force-dynamic";
export const maxDuration=60;
const sourceLabels:Record<EarningsSource,{ar:string;en:string}>={
  kdp:{ar:"Amazon KDP — كتبك",en:"Amazon KDP — Your books"},
  associates_books:{ar:"Amazon Associates — كتب العمولة",en:"Amazon Associates — Affiliate books"},
  associates_products:{ar:"Amazon Associates — منتجات العمولة",en:"Amazon Associates — Affiliate products"}
};
function money(value:string,currency:string,locale:string){return new Intl.NumberFormat(locale==="ar"?"ar-EG":"en-US",{style:"currency",currency,maximumFractionDigits:2}).format(Number(value)||0);}
function sourceName(source:EarningsSource,en:boolean){return sourceLabels[source]?.[en?"en":"ar"]||source;}
export async function generateMetadata(){return {title:(await getLocale())==="en"?"Amazon earnings":"أرباح أمازون"};}
export default async function EarningsPage({searchParams}:{searchParams:Promise<{imported?:string;duplicate?:string;error?:string}>}) {
 if(!(await isAdminAuthenticated())) redirect("/admin/login");
 const locale=await getLocale(); const en=locale==="en";
 let imports:EarningsImport[]=[]; let migrationMissing=false;
 try { imports=await listEarningsImports(); } catch(error) { migrationMissing=(error as {code?:string})?.code==="42P01"; if(!migrationMissing) throw error; }
 const params=await searchParams;
 const totals=new Map<string,{source:EarningsSource;currency:string;earned:number;paid:number;pending:number}>();
 for(const item of imports){const key=item.source+":"+item.currency;const current=totals.get(key)||{source:item.source,currency:item.currency,earned:0,paid:0,pending:0};current.earned+=Number(item.earned);current.paid+=Number(item.paid);current.pending+=Number(item.pending);totals.set(key,current);}
 const errors:Record<string,string>=en?{
  source:"Choose a valid Amazon account.",currency:"Enter a three-letter currency code such as USD or GBP.",file:"Choose a CSV report file.",size:"The CSV file must be smaller than 5 MB.",
  EMPTY_REPORT:"The CSV has no data rows.",EARNINGS_COLUMN_NOT_FOUND:"Could not identify an earnings/royalty column. Use a report with a column named Royalty, Earnings, Commission, or Amount Earned.",
  MIXED_CURRENCIES:"This file contains more than one currency. Import each currency in a separate report.",INVALID_CURRENCY:"The currency code is invalid.",FILE_TOO_LARGE:"The report is too large."
 }:{
  source:"اختر حساب أمازون صحيحًا.",currency:"أدخل رمز العملة المكوّن من ثلاثة أحرف مثل USD أو GBP.",file:"اختر ملف تقرير CSV.",size:"يجب ألا يتجاوز حجم الملف 5 ميجابايت.",
  EMPTY_REPORT:"ملف CSV لا يحتوي على صفوف بيانات.",EARNINGS_COLUMN_NOT_FOUND:"لم أتعرف على عمود الأرباح أو العوائد. يجب أن يحتوي التقرير على عمود باسم Royalty أو Earnings أو Commission أو Amount Earned.",
  MIXED_CURRENCIES:"يحتوي الملف على أكثر من عملة. استورد تقريرًا منفصلًا لكل عملة.",INVALID_CURRENCY:"رمز العملة غير صحيح.",FILE_TOO_LARGE:"حجم التقرير أكبر من المسموح."
 };
 const grouped=[...totals.values()];
 return <main className="container section">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="kicker">AMAZON / FINANCIAL OVERVIEW</p><h1 className="title mt-3">{en?"Amazon earnings & balances":"أرباح وأرصدة أمازون"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en?"Separate totals by account and currency. Figures come only from reports you import.":"متابعة مستقلة لكل حساب وعملة. الأرقام هنا مأخوذة فقط من التقارير التي ترفعها."}</p></div><Link href="/admin/affiliate" className="btn btn-outline">{en?"Affiliate management":"إدارة كتب ومنتجات العمولة"}</Link></div>
  {params.imported?<p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{en?"Report imported successfully.":"تم استيراد التقرير بنجاح."}</p>:null}
  {params.duplicate?<p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{en?"This exact report was already imported; no duplicate was added.":"هذا التقرير نفسه سبق استيراده؛ لم تتم إضافة نسخة مكررة."}</p>:null}
  {params.error?<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{errors[params.error]|| (en?"Import failed. Check the report format and try again.":"تعذر الاستيراد. راجع تنسيق التقرير وحاول مرة أخرى.")}</p>:null}
  {migrationMissing?<section className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"><h2 className="font-black">{en?"Database setup required":"خطوة إعداد قاعدة البيانات مطلوبة"}</h2><p className="mt-2">{en?"Apply the SQL migration migrations/20261223_create_amazon_earnings_imports.sql in Neon SQL Editor, then reload this page.":"طبّق ملف SQL migrations/20261223_create_amazon_earnings_imports.sql في Neon SQL Editor، ثم أعد تحميل الصفحة."}</p></section>:<>
  <section className="mt-8 grid gap-4 md:grid-cols-3">{(["kdp","associates_books","associates_products"] as EarningsSource[]).map(source=><article key={source} className="rounded-2xl border border-[var(--line)] bg-white p-5"><h2 className="font-black">{sourceName(source,en)}</h2>{grouped.filter(t=>t.source===source).length?grouped.filter(t=>t.source===source).map(t=><div key={t.currency} className="mt-3 border-t border-[var(--line)] pt-3"><p className="text-xs text-[var(--muted)]">{en?"Currency":"العملة"}: {t.currency}</p><p className="mt-1 text-2xl font-black">{money(String(t.earned),t.currency,locale)}</p><div className="mt-2 grid grid-cols-2 gap-2 text-xs"><p>{en?"Paid":"المدفوع"}<strong className="mt-1 block">{money(String(t.paid),t.currency,locale)}</strong></p><p>{en?"Pending":"المعلّق"}<strong className="mt-1 block">{money(String(t.pending),t.currency,locale)}</strong></p></div></div>):<p className="mt-3 text-sm text-[var(--muted)]">{en?"No report imported yet.":"لم يتم استيراد تقرير بعد."}</p>}</article>)}</section>
  <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-5"><h2 className="text-xl font-black">{en?"Import an Amazon CSV report":"استيراد تقرير أمازون بصيغة CSV"}</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{en?"Download a CSV report from KDP or Associates, then upload it here. The original file is not retained; only the calculated totals and file fingerprint are saved.":"نزّل تقرير CSV من KDP أو Associates ثم ارفعه هنا. لا نحتفظ بالملف الأصلي؛ نحفظ الإجماليات المحسوبة وبصمة الملف لمنع التكرار."}</p>
  <form action={importAmazonEarningsAction} className="mt-5 grid gap-4 md:grid-cols-2">
   <label className="text-sm font-bold">{en?"Amazon account":"حساب أمازون"}<select name="source" required className="mt-2 w-full rounded-lg border border-[var(--line)] p-3"><option value="kdp">Amazon KDP — {en?"Your books":"كتبك"}</option><option value="associates_books">Amazon Associates — {en?"Affiliate books":"كتب العمولة"}</option><option value="associates_products">Amazon Associates — {en?"Affiliate products":"منتجات العمولة"}</option></select></label>
   <label className="text-sm font-bold">{en?"Fallback currency":"العملة إذا لم يحددها الملف"}<input name="currency" defaultValue="USD" maxLength={3} pattern="[A-Za-z]{3}" required className="mt-2 w-full rounded-lg border border-[var(--line)] p-3" dir="ltr"/><span className="mt-1 block text-xs font-normal text-[var(--muted)]">USD · GBP · EUR · CAD · EGP · SAR · AED</span></label>
   <label className="text-sm font-bold md:col-span-2">{en?"CSV report file":"ملف التقرير CSV"}<input type="file" name="report" accept=".csv,text/csv" required className="mt-2 block w-full rounded-lg border border-[var(--line)] p-3 text-sm"/></label>
   <button className="btn btn-dark md:col-span-2" type="submit">{en?"Import report totals":"استيراد إجماليات التقرير"}</button>
  </form><p className="mt-3 text-xs leading-5 text-[var(--muted)]">{en?"The CSV needs a clear Royalty, Earnings, Commission, Fees, or Amount Earned column. Paid and Pending columns are optional. Reports with multiple currencies must be split first. Excel files are not accepted; export them as CSV.":"يجب أن يحتوي CSV على عمود واضح باسم Royalty أو Earnings أو Commission أو Fees أو Amount Earned. عمودا Paid وPending اختياريان. إذا احتوى التقرير على عملات متعددة فقسّمه أولًا. ملفات Excel غير مدعومة؛ صدّرها بصيغة CSV."}</p></section>
  <section className="mt-8"><h2 className="text-xl font-black">{en?"Import history":"سجل التقارير المستوردة"}</h2><div className="mt-3 overflow-x-auto rounded-xl border border-[var(--line)] bg-white"><table className="w-full min-w-[720px] text-sm"><thead><tr className="border-b border-[var(--line)] text-left"><th className="p-3">{en?"Account":"الحساب"}</th><th className="p-3">{en?"Report period":"الفترة"}</th><th className="p-3">{en?"Currency":"العملة"}</th><th className="p-3">{en?"Earned":"الأرباح"}</th><th className="p-3">{en?"Paid":"المدفوع"}</th><th className="p-3">{en?"Pending":"المعلّق"}</th><th className="p-3">{en?"Imported":"تاريخ الرفع"}</th></tr></thead><tbody>{imports.map(item=><tr key={item.id} className="border-b border-[var(--line)]"><td className="p-3">{sourceName(item.source,en)}</td><td className="p-3">{item.report_label||"—"}</td><td className="p-3">{item.currency}</td><td className="p-3">{money(item.earned,item.currency,locale)}</td><td className="p-3">{money(item.paid,item.currency,locale)}</td><td className="p-3">{money(item.pending,item.currency,locale)}</td><td className="p-3">{new Date(item.imported_at).toLocaleDateString(locale==="ar"?"ar-EG":"en-US")}</td></tr>)}{!imports.length?<tr><td colSpan={7} className="p-5 text-center text-[var(--muted)]">{en?"No imports yet.":"لا توجد تقارير مستوردة حتى الآن."}</td></tr>:null}</tbody></table></div></section>
  </>}
  <p className="mt-6 text-xs leading-6 text-[var(--muted)]">{en?"This dashboard is a report-based tracker, not a live Amazon connection. Amazon estimated royalties/fees and actual payments are distinct; do not treat estimated earnings as money already received.":"هذه اللوحة تعتمد على التقارير وليست اتصالًا مباشرًا بأمازون. العوائد والعمولات المقدّرة تختلف عن المدفوعات الفعلية؛ لا تعتبر الأرباح المقدّرة أموالًا وصلت إليك."}</p>
 </main>;
}
