import Link from "next/link";
import type { AffiliateProduct } from "@/lib/affiliate";
import { AffiliateProductCard } from "@/components/affiliate-product-card";
import { affiliateProductsEnabled } from "@/lib/affiliate";
import { localizedPath } from "@/lib/locale";
import { AMAZON_PRODUCT_CATEGORIES, amazonProductCategoryLabel } from "@/lib/amazon-product-categories";
export function AffiliateHomeSections({books,featuredBooks,recentBooks,products,locale}:{books:AffiliateProduct[];featuredBooks:AffiliateProduct[];recentBooks:AffiliateProduct[];products:AffiliateProduct[];locale:"ar"|"en"}) {
 const en=locale==="en";const enabled=affiliateProductsEnabled();
 const productGroups=AMAZON_PRODUCT_CATEGORIES.map(category=>[category.value,products.filter(product=>product.category===category.value).slice(0,5)] as [string,AffiliateProduct[]]).filter(([,items])=>items.length>0);
 return <>
  <section className="section"><div className="container">
   <div className="mb-8 flex items-end justify-between gap-4"><div><p className="kicker">AMAZON / BOOKS</p><h2 className="mt-2 text-3xl font-black">Amazon Books</h2><p className="mt-2 text-sm text-[var(--muted)]">{en?"Books selected from Amazon":"كتب مختارة من أمازون"}</p></div><Link href={localizedPath("/amazon-books", locale)} className="text-sm font-bold">{en?"View all →":"عرض الكل ←"}</Link></div>
   {books.length?<div className="space-y-8">
    {featuredBooks.length?<div><h3 className="mb-5 text-lg font-bold">{en?"Top 5 by engagement · last 30 days":"أفضل 5 حسب المشاهدات والنقرات · آخر 30 يوماً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{featuredBooks.map(p=><AffiliateProductCard key={"featured-"+p.id} product={p} locale={locale}/>)}</div></div>:null}
    {recentBooks.length?<div><h3 className="mb-5 text-lg font-bold">{en?"5 recently added":"5 كتب أضيفت مؤخراً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{recentBooks.map(p=><AffiliateProductCard key={"recent-"+p.id} product={p} locale={locale}/>)}</div></div>:null}
   </div>:<div className="rounded-2xl bg-[#eee2ce] p-7 text-[#1c3451]"><p>{en?"Affiliate books will appear here when published from the admin dashboard.":"ستظهر كتب العمولة هنا بعد إضافتها ونشرها من لوحة الإدارة."}</p><Link href={localizedPath("/amazon-books", locale)} className="mt-3 inline-block text-sm font-bold underline">{en?"Explore Amazon Books":"استكشف كتب أمازون"}</Link></div>}
   <p className="mt-4 text-xs leading-6 text-[var(--muted)]">{en?"As an Amazon Associate I earn from qualifying purchases.":"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p>
  </div></section>
  <section className="section bg-white"><div className="container"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="kicker">AMAZON / PRODUCTS</p><h2 className="mt-2 text-3xl font-black">Amazon Products</h2><p className="mt-2 text-sm text-[var(--muted)]">{en?"Useful finds across product categories":"منتجات مختارة من تصنيفات متعددة"}</p></div><Link href={localizedPath("/amazon-products", locale)} className="text-sm font-bold">{en?"View all →":"عرض الكل ←"}</Link></div>{enabled&&products.length?<div className="space-y-8">{productGroups.map(([category,items])=><div key={category}><h3 className="mb-4 text-lg font-bold">{amazonProductCategoryLabel(category,locale)}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{items.slice(0,5).map(p=><AffiliateProductCard key={p.id} product={p} locale={locale}/>)}</div></div>)}</div>:<div className="rounded-2xl border border-dashed border-[var(--line)] p-10 text-center"><p className="text-xl font-black">{en?"Coming soon":"قريبًا"}</p><p className="mt-2 text-sm text-[var(--muted)]">{en?"This section is being prepared.":"نعمل على تجهيز هذا القسم لإضافة المنتجات قريبًا."}</p></div>}{enabled?<p className="mt-4 text-xs leading-6 text-[var(--muted)]">{en?"As an Amazon Associate I earn from qualifying purchases.":"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p>:null}</div></section>
 </>;
}
