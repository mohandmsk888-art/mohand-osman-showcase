import Link from "next/link";
import ProductCard from "@/components/product-card";
import { listPublishedProducts, type ShowcaseProduct } from "@/lib/products";

export const dynamic = "force-dynamic";

function ProductSection({items,label,title,href,emptyText,theme}:{items:ShowcaseProduct[];label:string;title:string;href:string;emptyText:string;theme:"shirt"|"book"}) {
  return <section className={`section ${theme==="shirt"?"bg-white":""}`}>
    <div className="container">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div><p className="kicker">{label}</p><h2 className="mt-2 text-3xl font-black">{title}</h2></div>
        <Link href={href} className="text-sm font-bold">عرض الكل ←</Link>
      </div>
      {items.length ? <div className="grid gap-5 sm:grid-cols-2">{items.slice(0,2).map(product=><ProductCard key={product.slug} product={product}/>)}</div> :
        <div className={`rounded-2xl p-8 ${theme==="shirt"?"bg-[#202020] text-white":"bg-[#eee2ce] text-[#1c3451]"}`}>
          <p className="leading-7">{emptyText}</p>
        </div>}
    </div>
  </section>;
}

export default async function Home(){
  const [shirts,books]=await Promise.all([
    listPublishedProducts("teeloom"),
    listPublishedProducts("mohand-osman")
  ]);
  return <main>
    <section className="container py-16 md:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="kicker">عالم من التصاميم والكلمات</p>
        <h1 className="title mt-5">اكتشف ما <span className="text-[var(--orange)]">أصنعه</span></h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[var(--muted)]">تصاميم أرتديها، وكتب أشارك بها أفكاري. بوابتان مستقلتان تحت اسم واحد.</p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <Link href="/tshirts" className="brand-card bg-[#202020] text-white"><div><span className="text-sm font-bold text-[#f28b32]">01 / STREETWEAR</span><h2 className="mt-4 text-4xl font-black">TeeLoom</h2><p className="mt-3 text-sm text-white/70">تصاميم تيشيرتات بروح عصرية مستقلة.</p></div><span className="font-bold text-[#f28b32]">استكشف التصاميم ←</span></Link>
        <Link href="/books" className="brand-card bg-[#eee2ce] text-[#1c3451]"><div><span className="text-sm font-bold">02 / BOOKS & IDEAS</span><h2 className="mt-4 text-4xl font-black">Mohand Osman</h2><p className="mt-3 text-sm text-[#1c3451]/70">كتب وأفكار وصفحات تستحق الاكتشاف.</p></div><span className="font-bold">اكتشف الكتب ←</span></Link>
      </div>
    </section>
    <ProductSection items={shirts} label="TEELOOM" title="من عالم التيشيرتات" href="/tshirts" emptyText="ستظهر هنا تصاميم TeeLoom فور إضافة منتجات حقيقية ونشرها من لوحة الإدارة." theme="shirt"/>
    <ProductSection items={books} label="MOHAND OSMAN" title="من مكتبة الكلمات" href="/books" emptyText="ستظهر هنا كتب Mohand Osman فور إضافة بياناتها وأغلفتها وروابطها الصحيحة ونشرها." theme="book"/>
    <section className="container pb-20">
      <div className="rounded-3xl bg-[#18202b] px-7 py-10 text-white md:px-12">
        <div className="max-w-2xl"><p className="text-sm font-bold text-[#f28b32]">رسائل من عالمي</p><h2 className="mt-3 text-3xl font-black">تابع جديد التصاميم والكتب</h2><p className="mt-3 leading-7 text-white/70">اشترك لتصلك التحديثات المهمة فقط. لن يتم تفعيل الاشتراك قبل ربط خدمة بريدية وإعداد الموافقة.</p><Link href="/newsletter" className="btn btn-orange mt-6">الاشتراك في القائمة البريدية</Link></div>
      </div>
    </section>
  </main>;
}
