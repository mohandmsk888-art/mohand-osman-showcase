// Homepage discovery: curated books and live engagement rankings.
import Link from "next/link";
import ProductCard from "@/components/product-card";
import { listPublishedProducts, type ShowcaseProduct } from "@/lib/products";
import { getLocale } from "@/lib/locale";
import { listAffiliateProducts } from "@/lib/affiliate";
import { AffiliateHomeSections } from "@/components/affiliate-home-sections";
import { BookDiscoverySections } from "@/components/book-discovery-sections";
import { getHomepageBookCollections } from "@/lib/book-engagement";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };
function ProductSection({items,label,title,href,emptyText,theme,locale}:{items:ShowcaseProduct[];label:string;title:string;href:string;emptyText:string;theme:"shirt"|"book";locale:"ar"|"en"}) {
 const en=locale==="en";
 return <section className={`section ${theme==="shirt"?"bg-white":""}`}><div className="container"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="kicker">{label}</p><h2 className="mt-2 text-3xl font-black">{title}</h2></div><Link href={href} className="text-sm font-bold">{en?"View all →":"عرض الكل ←"}</Link></div>{items.length?<div className={`grid gap-4 ${theme==="book"?"grid-cols-2 sm:grid-cols-3 xl:grid-cols-5":"sm:grid-cols-2"}`}>{(theme==="book"?items:items.slice(0,2)).map(product=><ProductCard key={product.slug} product={product} locale={locale}/>)}</div>:<div className={`rounded-2xl p-8 ${theme==="shirt"?"bg-[#202020] text-white":"bg-[#eee2ce] text-[#1c3451]"}`}><p className="leading-7">{emptyText}</p></div>}</div></section>;
}
export default async function Home(){
 const locale=await getLocale(); const en=locale==="en";
 const [allShirts,books,affiliateBooks,affiliateProducts,bookCollections]=await Promise.all([listPublishedProducts("teeloom"),listPublishedProducts("mohand-osman"),listAffiliateProducts("books"),listAffiliateProducts("products"),getHomepageBookCollections()]); const shirts=allShirts.filter(product=>product.tshirt_audience==="men" || product.tshirt_audience==="everyone");
 return <main>
 <section className="container py-16 md:py-24"><div className="mx-auto max-w-3xl text-center"><p className="kicker">{en?"A world of designs and words":"عالم من التصاميم والكلمات"}</p><h1 className="title mt-5">{en?<>Discover what I <span className="text-[var(--orange)]">create</span></>:<>اكتشف ما <span className="text-[var(--orange)]">أصنعه</span></>}</h1><p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[var(--muted)]">{en?"Wearable designs and books that share ideas. Two independent worlds under one name.":"تصاميم أرتديها، وكتب أشارك بها أفكاري. بوابتان مستقلتان تحت اسم واحد."}</p></div>
 <div className="mt-12 grid gap-5 md:grid-cols-2"><Link href="/tshirts" className="brand-card bg-[#202020] text-white"><div><span className="text-sm font-bold text-[#f28b32]">01 / STREETWEAR</span><h2 className="mt-4 text-4xl font-black">TeeLoom</h2><p className="mt-3 text-sm text-white/70">{en?"Modern t-shirt designs with an independent spirit.":"تصاميم تيشيرتات بروح عصرية مستقلة."}</p></div><span className="font-bold text-[#f28b32]">{en?"Explore designs →":"استكشف التصاميم ←"}</span></Link><Link href="/books" className="brand-card bg-[#eee2ce] text-[#1c3451]"><div><span className="text-sm font-bold">02 / BOOKS & IDEAS</span><h2 className="mt-4 text-4xl font-black">Mohand Osman</h2><p className="mt-3 text-sm text-[#1c3451]/70">{en?"Books, ideas, and pages worth discovering.":"كتب وأفكار وصفحات تستحق الاكتشاف."}</p></div><span className="font-bold">{en?"Discover books →":"اكتشف الكتب ←"}</span></Link></div></section>
 <ProductSection items={shirts} label="TEELOOM" title={en?"From the T-shirt collection":"من عالم التيشيرتات"} href="/tshirts" emptyText={en?"TeeLoom designs will appear here once real products are added and published from the admin dashboard.":"ستظهر هنا تصاميم TeeLoom فور إضافة منتجات حقيقية ونشرها من لوحة الإدارة."} theme="shirt" locale={locale}/>
 <ProductSection items={books} label="MOHAND OSMAN" title={en?"My books":"كتبي"} href="/books" emptyText={en?"Mohand Osman books will appear here once their details, covers, and verified links are published.":"ستظهر هنا كتب Mohand Osman فور إضافة بياناتها وأغلفتها وروابطها الصحيحة ونشرها."} theme="book" locale={locale}/>
 <AffiliateHomeSections books={affiliateBooks} products={affiliateProducts} locale={locale}/>
 <BookDiscoverySections collections={bookCollections} locale={locale}/>
 <section className="container pb-20"><div className="rounded-3xl bg-[#18202b] px-7 py-10 text-white md:px-12"><div className="max-w-2xl"><p className="text-sm font-bold text-[#f28b32]">{en?"Notes from my world":"رسائل من عالمي"}</p><h2 className="mt-3 text-3xl font-black">{en?"Follow new designs and books":"تابع جديد التصاميم والكتب"}</h2><p className="mt-3 leading-7 text-white/70">{en?"Subscribe for important updates only. Email subscriptions are not active until the mailing service and consent flow are configured.":"اشترك لتصلك التحديثات المهمة فقط. لن يتم تفعيل الاشتراك قبل ربط خدمة بريدية وإعداد الموافقة."}</p><Link href="/newsletter" className="btn btn-orange mt-6">{en?"Join the newsletter":"الاشتراك في القائمة البريدية"}</Link></div></div></section>
 </main>;
}