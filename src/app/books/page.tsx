import Link from "next/link";
import ProductCard from "@/components/product-card";
import { AffiliateProductCard } from "@/components/affiliate-product-card";
import { listPublishedProducts } from "@/lib/products";
import { listAffiliateProducts } from "@/lib/affiliate";
import { getLocale, localizedPath } from "@/lib/locale";
import { listBookCategories } from "@/lib/book-categories";
import { getBookShowcaseCollections } from "@/lib/book-engagement";

export const dynamic = "force-dynamic";
type SearchParams = Promise<{q?:string;source?:string;sort?:string;showAll?:string}>;

export async function generateMetadata() {
  const locale = await getLocale();
  const en = locale === "en";
  const title = en ? "Mohand Osman Books" : "كتب Mohand Osman";
  const description = en
    ? "Explore books by Mohand Osman and curated Amazon selections, including journals, creative workbooks, coloring books, and more."
    : "اكتشف كتب Mohand Osman إلى جانب مجموعة مختارة من أمازون، تشمل الدفاتر وكتب الأنشطة والتلوين والمزيد.";
  return {title,description,alternates:{canonical:localizedPath("/books",locale)},openGraph:{type:"website",title,description,url:localizedPath("/books",locale)}};
}
function matchesSearch(values:Array<string|null|undefined>,query:string) {
  if(!query) return true;
  return values.filter(Boolean).join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase());
}
function orderBySlugs<T extends {slug:string}>(items:T[],slugs:string[]) {
  const map=new Map(items.map(item=>[item.slug,item]));
  const ordered=slugs.map(slug=>map.get(slug)).filter((item):item is T=>Boolean(item));
  const included=new Set(ordered.map(item=>item.slug));
  return [...ordered,...items.filter(item=>!included.has(item.slug))];
}
function selectBySlugs<T extends {slug:string}>(items:T[],slugs:string[]) {
  const map=new Map(items.map(item=>[item.slug,item]));
  return slugs.map(slug=>map.get(slug)).filter((item):item is T=>Boolean(item));
}

export default async function Books({searchParams}:{searchParams:SearchParams}) {
  const locale=await getLocale(); const en=locale==="en"; const params=await searchParams;
  const query=(params.q||"").trim().slice(0,100);
  const source=["all","own","amazon"].includes(params.source||"")?params.source||"all":"all";
  const sort=params.sort==="title"?"title":"recent"; const showAll=params.showAll==="1";
  const [allProducts,allAffiliateBooks,categories,collections]=await Promise.all([
    listPublishedProducts("mohand-osman"),listAffiliateProducts("books"),listBookCategories(),getBookShowcaseCollections()
  ]);
  let products=allProducts.filter(book=>matchesSearch([book.title,book.title_en,book.author,book.short_description,book.short_description_en],query));
  let affiliateBooks=allAffiliateBooks.filter(book=>matchesSearch([book.title,book.title_en,book.author,book.description,book.description_en,book.category],query));
  if(sort==="title") {
    products=[...products].sort((a,b)=>(a.title_en||a.title).localeCompare(b.title_en||b.title));
    affiliateBooks=[...affiliateBooks].sort((a,b)=>(a.title_en||a.title).localeCompare(b.title_en||b.title));
  } else {
    products=orderBySlugs(products,[...collections.ownFeatured,...collections.ownRecent,...collections.ownRemaining].map(item=>item.slug));
    affiliateBooks=orderBySlugs(affiliateBooks,[...collections.affiliateFeatured,...collections.affiliateRecent,...collections.affiliateRemaining].map(item=>item.slug));
  }
  const total=allProducts.length+allAffiliateBooks.length;
  const visibleOwn=source!=="amazon"; const visibleAmazon=source!=="own";
  const ownFeatured=sort==="title"?products.slice(0,5):selectBySlugs(products,collections.ownFeatured.map(item=>item.slug));
  const ownRecent=sort==="title"?products.slice(5,10):selectBySlugs(products,collections.ownRecent.map(item=>item.slug));
  const ownRemaining=showAll?(sort==="title"?products.slice(10):selectBySlugs(products,collections.ownRemaining.map(item=>item.slug))):[];
  const amazonFeatured=sort==="title"?affiliateBooks.slice(0,5):selectBySlugs(affiliateBooks,collections.affiliateFeatured.map(item=>item.slug));
  const amazonRecent=sort==="title"?affiliateBooks.slice(5,10):selectBySlugs(affiliateBooks,collections.affiliateRecent.map(item=>item.slug));
  const amazonRemaining=showAll?(sort==="title"?affiliateBooks.slice(10):selectBySlugs(affiliateBooks,collections.affiliateRemaining.map(item=>item.slug))):[];
  const queryString=new URLSearchParams(); if(query)queryString.set("q",query); if(source!=="all")queryString.set("source",source); if(sort!=="recent")queryString.set("sort",sort);
  const moreQuery=new URLSearchParams(queryString); moreQuery.set("showAll","1");
  const tabHref=(value:string)=>{const next=new URLSearchParams();if(query)next.set("q",query);if(sort!=="recent")next.set("sort",sort);if(value!=="all")next.set("source",value);const suffix=next.toString();return localizedPath("/books",locale)+(suffix?"?"+suffix:"");};
  const ownTopTitle=sort==="title"?(en?"Books A–Z":"الكتب أبجدياً"):(en?"Top 5 by engagement · last 30 days":"أفضل 5 حسب المشاهدات والنقرات · آخر 30 يوماً");
  const recentTitle=sort==="title"?(en?"More books":"بقية الكتب"):(en?"5 recently added":"5 كتب أضيفت مؤخراً");

  return <main className="container section">
    <p className="kicker">MOHAND OSMAN / BOOKS</p>
    <h1 className="title mt-4">{en?"Books and ideas from my journey":"كتب وأفكار من رحلتي"}</h1>
    <p className="mt-5 max-w-2xl leading-8 text-[var(--muted)]">{en?"Discover my published work alongside selected books from Amazon. Browse by source, search by title or author, or choose a topic to find related books.":"اكتشف كتبي المنشورة إلى جانب الكتب المختارة من أمازون. تصفح حسب مصدر الكتاب، أو ابحث بالعنوان أو اسم المؤلف، أو اختر موضوعاً لتجد الكتب المرتبطة به."}</p>
    <section className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5" aria-label={en?"Book library navigation":"التنقل في مكتبة الكتب"}>
      <div className="flex flex-wrap gap-2" aria-label={en?"Book sources":"مصادر الكتب"}>
        <Link href={tabHref("all")} aria-current={source==="all"?"page":undefined} prefetch={true} className={source==="all"?"rounded-full bg-[#1c3451] px-4 py-2 text-sm font-bold !text-white":"rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold !text-[#1c3451] hover:bg-white"}>{en?"All books":"كل الكتب"} <span className="opacity-75">({total})</span></Link>
        <Link href={tabHref("own")} aria-current={source==="own"?"page":undefined} prefetch={true} className={source==="own"?"rounded-full bg-[#1c3451] px-4 py-2 text-sm font-bold !text-white":"rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold !text-[#1c3451] hover:bg-white"}>{en?"My books":"كتبي"} <span className="opacity-75">({allProducts.length})</span></Link>
        <Link href={tabHref("amazon")} aria-current={source==="amazon"?"page":undefined} prefetch={true} className={source==="amazon"?"rounded-full bg-[#1c3451] px-4 py-2 text-sm font-bold !text-white":"rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold !text-[#1c3451] hover:bg-white"}>{en?"Amazon selections":"كتب مختارة من أمازون"} <span className="opacity-75">({allAffiliateBooks.length})</span></Link>
      </div>
      <form action={localizedPath("/books",locale)} method="get" className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input type="hidden" name="source" value={source}/>
        <label className="sr-only" htmlFor="book-search">{en?"Search books or authors":"ابحث عن كتاب أو مؤلف"}</label>
        <input id="book-search" name="q" type="search" defaultValue={query} placeholder={en?"Search by book title, author, or keyword…":"ابحث باسم الكتاب أو المؤلف أو كلمة مفتاحية…"} className="min-w-0 rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[#1c3451]"/>
        <label className="sr-only" htmlFor="book-sort">{en?"Sort books":"ترتيب الكتب"}</label>
        <select id="book-sort" name="sort" defaultValue={sort} className="rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm"><option value="recent">{en?"Automatic ranking":"الترتيب التلقائي"}</option><option value="title">{en?"Title: A–Z":"العنوان: أبجدياً"}</option></select>
        <button type="submit" className="rounded-xl bg-[#1c3451] px-5 py-3 text-sm font-bold text-white hover:opacity-90">{en?"Search":"بحث"}</button>
      </form>
      {query?<p className="mt-3 text-sm text-[var(--muted)]">{en?"Showing results for “"+query+"”":"نتائج البحث عن «"+query+"»"} · <Link href={tabHref(source)} className="font-semibold underline">{en?"Clear search":"مسح البحث"}</Link></p>:null}
    </section>
    <section className="mt-8" aria-labelledby="categories-heading">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="categories-heading" className="text-lg font-bold">{en?"Browse all books by category":"تصفح جميع الكتب حسب التصنيف"}</h2><span className="text-xs text-[var(--muted)]">{en?"Categories include both sources":"التصنيفات تجمع الكتب من المصدرين"}</span></div>
      <div className="mt-3 flex flex-wrap gap-2">{categories.map(category=><Link key={category.id} href={localizedPath("/books/category/"+category.slug,locale)} prefetch={true} className="rounded-full border border-[var(--line)] px-3 py-2 text-sm hover:bg-[var(--surface)]">{en?category.name_en:category.name_ar||category.name_en}</Link>)}</div>
    </section>
    {total>0?<div className="mt-10">
      {visibleOwn?<section id="my-books" aria-labelledby="my-books-heading" className="scroll-mt-24">
        <div className="mb-5 flex items-end justify-between gap-4"><h2 id="my-books-heading" className="text-2xl font-black">{en?"My Books":"كتبي"}</h2><span className="text-sm text-[var(--muted)]">{products.length} {en?"books":"كتاباً"}</span></div>
        {products.length?<>
          {ownFeatured.length?<><h3 className="mb-4 text-lg font-bold">{ownTopTitle}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{ownFeatured.map(product=><ProductCard key={"own-featured-"+product.slug} product={product} locale={locale}/>)}</div></>:null}
          {ownRecent.length?<><h3 className="mb-4 mt-8 text-lg font-bold">{recentTitle}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{ownRecent.map(product=><ProductCard key={"own-recent-"+product.slug} product={product} locale={locale}/>)}</div></>:null}
          {ownRemaining.length?<><h3 className="mb-4 mt-8 text-lg font-bold">{en?"More books":"المزيد من الكتب"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{ownRemaining.map(product=><ProductCard key={"own-more-"+product.slug} product={product} locale={locale}/>)}</div></>:null}
          {!showAll&&products.length>10?<Link href={localizedPath("/books",locale)+"?"+moreQuery.toString()+"#my-books"} className="btn btn-outline mt-5">{en?"Show all "+products.length+" of my books":"عرض كل كتبي ("+products.length+")"}</Link>:null}
        </>:<p className="rounded-xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">{en?"No books match your search.":"لا توجد كتب تطابق بحثك."}</p>}
      </section>:null}
      {visibleAmazon?<section id="amazon-books" aria-labelledby="amazon-books-heading" className={(visibleOwn&&products.length>0?"mt-12 border-t border-[var(--line)] pt-10 ":"")+"scroll-mt-24"}>
        <div className="mb-5 flex items-end justify-between gap-4"><h2 id="amazon-books-heading" className="text-2xl font-black">{en?"Selected Books from Amazon":"كتب مختارة من أمازون"}</h2><span className="text-sm text-[var(--muted)]">{affiliateBooks.length} {en?"books":"كتاباً"}</span></div>
        <p className="mb-5 max-w-2xl text-sm leading-7 text-[var(--muted)]">{en?"A curated selection of books you may enjoy. Some links may be affiliate links.":"مجموعة مختارة من الكتب التي قد تنال إعجابك. بعض الروابط قد تكون روابط تسويقية بالعمولة."}</p>
        {affiliateBooks.length?<>
          {amazonFeatured.length?<><h3 className="mb-4 text-lg font-bold">{en?"Top 5 by engagement · last 30 days":"أفضل 5 حسب المشاهدات والنقرات · آخر 30 يوماً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{amazonFeatured.map(product=><AffiliateProductCard key={"affiliate-featured-"+product.id} product={product} locale={locale}/>)}</div></>:null}
          {amazonRecent.length?<><h3 className="mb-4 mt-8 text-lg font-bold">{en?"5 recently added":"5 كتب أضيفت مؤخراً"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{amazonRecent.map(product=><AffiliateProductCard key={"affiliate-recent-"+product.id} product={product} locale={locale}/>)}</div></>:null}
          {amazonRemaining.length?<><h3 className="mb-4 mt-8 text-lg font-bold">{en?"More Amazon books":"المزيد من كتب أمازون"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{amazonRemaining.map(product=><AffiliateProductCard key={"affiliate-more-"+product.id} product={product} locale={locale}/>)}</div></>:null}
          {!showAll&&affiliateBooks.length>10?<Link href={localizedPath("/books",locale)+"?"+moreQuery.toString()+"#amazon-books"} className="btn btn-outline mt-5">{en?"Show all "+affiliateBooks.length+" Amazon books":"عرض كل كتب أمازون ("+affiliateBooks.length+")"}</Link>:null}
        </>:<p className="rounded-xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">{en?"No Amazon books match your search.":"لا توجد كتب من أمازون تطابق بحثك."}</p>}
        <p className="mt-5 text-xs leading-6 text-[var(--muted)]">{en?"As an Amazon Associate I earn from qualifying purchases.":"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p>
      </section>:null}
    </div>:<div className="mt-10 rounded-2xl bg-[#eee2ce] p-8 text-[#1c3451]"><h2 className="text-2xl font-bold">{en?"Mohand Osman Library":"مكتبة Mohand Osman"}</h2><p className="mt-3">{en?"Books will appear after their details, covers, and verified Amazon links are added.":"ستظهر الكتب بعد إدخال بياناتها وأغلفتها وروابط أمازون الصحيحة."}</p><p className="mt-4 text-sm">{en?"No books have been published yet.":"لا توجد كتب منشورة حالياً."}</p></div>}
    <Link href={localizedPath("/",locale)} className="btn btn-outline mt-8">{en?"Back to home":"العودة للرئيسية"}</Link>
  </main>;
}
