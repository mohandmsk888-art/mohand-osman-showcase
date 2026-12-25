// Homepage discovery: automatic 30-day engagement ranking plus newest additions.
import Link from "next/link";
import { LiveVisitorCounter } from "@/components/live-visitor-counter";
import ProductCard from "@/components/product-card";
import { listPublishedProducts, type ShowcaseProduct } from "@/lib/products";
import { getLocale, localizedPath } from "@/lib/locale";
import { affiliateShowcasePublicEnabled, listAffiliateProducts } from "@/lib/affiliate";
import { AffiliateHomeSections } from "@/components/affiliate-home-sections";
import { getBookShowcaseCollections } from "@/lib/book-engagement";

function ProductSection({items,label,title,href,emptyText,theme,locale,featuredItems,recentItems}:{items:ShowcaseProduct[];label:string;title:string;href:string;emptyText:string;theme:"shirt"|"book";locale:"ar"|"en";featuredItems?:ShowcaseProduct[];recentItems?:ShowcaseProduct[]}) {
 const en=locale==="en";
 return <section className={"section "+(theme==="shirt"?"bg-white":"")}><div className="container"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="kicker">{label}</p><h2 className="mt-2 text-3xl font-black">{title}</h2></div><Link href={href} className="text-sm font-bold">{en?"View all →":"عرض الكل ←"}</Link></div>
 {items.length?(theme==="book"?<div className="space-y-8">
  {featuredItems?.length?<div><h3 className="mb-5 text-lg font-bold">{en?"Top 5 by engagement · last 30 days":"أفضل 5 حسب المشاهدات والنقرات · آخر 30 يوماً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{featuredItems.map(product=><ProductCard key={"featured-"+product.slug} product={product} locale={locale}/>)}</div></div>:null}
  {recentItems?.length?<div><h3 className="mb-5 text-lg font-bold">{en?"5 recently added":"5 كتب أضيفت مؤخراً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{recentItems.map(product=><ProductCard key={"recent-"+product.slug} product={product} locale={locale}/>)}</div></div>:null}
 </div>:<div className="grid gap-4 sm:grid-cols-2">{items.slice(0,2).map(product=><ProductCard key={product.slug} product={product} locale={locale}/>)}</div>):<div className={"rounded-2xl p-8 "+(theme==="shirt"?"bg-[#202020] text-white":"bg-[#eee2ce] text-[#1c3451]")}><p className="leading-7">{emptyText}</p></div>}
 </div></section>;
}
function bySlug<T extends {slug:string}>(items:T[],slugs:string[]){const map=new Map(items.map(item=>[item.slug,item]));return slugs.map(slug=>map.get(slug)).filter((item):item is T=>Boolean(item));}

export async function generateMetadata() {
 const locale = await getLocale();
 const canonical = localizedPath("/", locale);
 return {
  alternates: { canonical },
 };
}

export default async function Home(){
 const locale=await getLocale();const en=locale==="en";
 const [allShirts,books,affiliateBooks,affiliateProducts,bookCollections]=await Promise.all([
  listPublishedProducts("teeloom"),listPublishedProducts("mohand-osman"),listAffiliateProducts("books"),listAffiliateProducts("products", true, 5),getBookShowcaseCollections()
 ]);
 const shirts=allShirts.filter(product=>product.tshirt_audience==="men"||product.tshirt_audience==="everyone");
 const ownFeatured=bySlug(books,bookCollections.ownFeatured.map(item=>item.slug));
 const ownRecent=bySlug(books,bookCollections.ownRecent.map(item=>item.slug));
 const affiliateFeatured=bySlug(affiliateBooks,bookCollections.affiliateFeatured.map(item=>item.slug));
 const affiliateRecent=bySlug(affiliateBooks,bookCollections.affiliateRecent.map(item=>item.slug));
 return <main>
 <section className="container py-16 md:py-24"><div className="mx-auto max-w-3xl text-center"><p className="kicker">{en?"A world of designs and words":"عالم من التصاميم والكلمات"}</p><h1 className="title mt-5">{en?<>Discover what I <span className="text-[var(--orange)]">create</span></>:<>اكتشف ما <span className="text-[var(--orange)]">أصنعه</span></>}</h1><p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[var(--muted)]">{en?"Wearable designs and books that share ideas. Two independent worlds under one name.":"تصاميم أرتديها، وكتب أشارك بها أفكاري. بوابتان مستقلتان تحت اسم واحد."}</p></div>
 <div className="mt-12 grid gap-5 md:grid-cols-2"><Link href={localizedPath("/tshirts", locale)} className="brand-card bg-[#202020] text-white"><div><span className="text-sm font-bold text-[#f28b32]">01 / STREETWEAR</span><h2 className="mt-4 text-4xl font-black">TeeLoom</h2><p className="mt-3 text-sm text-white/70">{en?"Modern t-shirt designs with an independent spirit.":"تصاميم تيشيرتات بروح عصرية مستقلة."}</p></div><span className="font-bold text-[#f28b32]">{en?"Explore designs →":"استكشف التصاميم ←"}</span></Link><Link href={localizedPath("/books", locale)} className="brand-card bg-[#eee2ce] text-[#1c3451]"><div><span className="text-sm font-bold">02 / BOOKS & IDEAS</span><h2 className="mt-4 text-4xl font-black">Mohand Osman</h2><p className="mt-3 text-sm text-[#1c3451]/70">{en?"Books, ideas, and pages worth discovering.":"كتب وأفكار وصفحات تستحق الاكتشاف."}</p></div><span className="font-bold">{en?"Discover books →":"اكتشف الكتب ←"}</span></Link></div></section>
 <ProductSection items={shirts} label="TEELOOM" title={en?"From the T-shirt collection":"من عالم التيشيرتات"} href={localizedPath("/tshirts", locale)} emptyText={en?"TeeLoom designs will appear here once real products are added and published from the admin dashboard.":"ستظهر هنا تصاميم TeeLoom فور إضافة منتجات حقيقية ونشرها من لوحة الإدارة."} theme="shirt" locale={locale}/>
 <ProductSection items={[...ownFeatured,...ownRecent]} featuredItems={ownFeatured} recentItems={ownRecent} label="MOHAND OSMAN" title={en?"My books":"كتبي"} href={localizedPath("/books", locale)} emptyText={en?"Mohand Osman books will appear here once their details, covers, and verified links are published.":"ستظهر هنا كتب Mohand Osman فور إضافة بياناتها وأغلفتها وروابطها الصحيحة ونشرها."} theme="book" locale={locale}/>
 {affiliateShowcasePublicEnabled() ? <AffiliateHomeSections books={[...affiliateFeatured,...affiliateRecent]} featuredBooks={affiliateFeatured} recentBooks={affiliateRecent} products={affiliateProducts} locale={locale}/> : null}
 
 <section className="container pb-20"><div className="rounded-3xl bg-[#18202b] px-7 py-10 text-white md:px-12"><div className="max-w-2xl"><p className="text-sm font-bold text-[#f28b32]">{en?"Notes from my world":"رسائل من عالمي"}</p><h2 className="mt-3 text-3xl font-black">{en?"Follow new designs and books":"تابع جديد التصاميم والكتب"}</h2><p className="mt-3 leading-7 text-white/70">{en?"Subscribe for important updates only. Email subscriptions are not active until the mailing service and consent flow are configured.":"اشترك لتصلك التحديثات المهمة فقط. لن يتم تفعيل الاشتراك قبل ربط خدمة بريدية وإعداد الموافقة."}</p><Link href={localizedPath("/newsletter", locale)} className="btn btn-orange mt-6">{en?"Join the newsletter":"الاشتراك في القائمة البريدية"}</Link></div></div></section>
 <section className="container pb-14" aria-label={en ? "Live visitor count" : "عداد الزوار"}><div className="flex justify-center"><LiveVisitorCounter locale={locale} /></div></section>
 </main>;
}
