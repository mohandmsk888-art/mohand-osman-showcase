import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, localizedPath } from "@/lib/locale";
import { affiliateShowcasePublicEnabled, listAffiliateProducts } from "@/lib/affiliate";
import { AffiliateProductCard } from "@/components/affiliate-product-card";
import { listBookCategories } from "@/lib/book-categories";
import { getBookShowcaseCollections } from "@/lib/book-engagement";

export const dynamic="force-dynamic";
export async function generateMetadata(){const locale=await getLocale();const en=locale==="en";return {title:en?"Amazon Books":"كتب أمازون",description:en?"Browse a curated collection of books available on Amazon, explore titles by topic, and visit each listing for details and availability.":"تصفح مجموعة مختارة من الكتب المتاحة على أمازون، واستكشف العناوين حسب الموضوع وانتقل إلى تفاصيل كل كتاب.",alternates:{canonical:localizedPath("/amazon-books",locale)}};}
function orderBySlugs<T extends {slug:string}>(items:T[],slugs:string[]){const map=new Map(items.map(item=>[item.slug,item]));const ordered=slugs.map(slug=>map.get(slug)).filter((item):item is T=>Boolean(item));const included=new Set(ordered.map(item=>item.slug));return [...ordered,...items.filter(item=>!included.has(item.slug))];}
function selectBySlugs<T extends {slug:string}>(items:T[],slugs:string[]){const map=new Map(items.map(item=>[item.slug,item]));return slugs.map(slug=>map.get(slug)).filter((item):item is T=>Boolean(item));}
export default async function AmazonBooks(){
 const locale=await getLocale();const en=locale==="en";
 if(!affiliateShowcasePublicEnabled()) notFound();
 const [allBooks,categories,collections]=await Promise.all([listAffiliateProducts("books"),listBookCategories(),getBookShowcaseCollections()]);
 const books=orderBySlugs(allBooks,[...collections.affiliateFeatured,...collections.affiliateRecent,...collections.affiliateRemaining].map(item=>item.slug));
 const featured=selectBySlugs(books,collections.affiliateFeatured.map(item=>item.slug));
 const recent=selectBySlugs(books,collections.affiliateRecent.map(item=>item.slug));
 const remaining=selectBySlugs(books,collections.affiliateRemaining.map(item=>item.slug));
 return <main className="container section"><p className="kicker">AMAZON / BOOKS</p><h1 className="title mt-4">Amazon Books</h1>
 <p className="mt-4 max-w-2xl leading-8 text-[var(--muted)]">{en?"Explore selected books available on Amazon. Select a book to visit its Amazon listing.":"اكتشف مجموعة من الكتب المختارة والمتاحة على أمازون. اضغط على الكتاب لاستكشاف تفاصيله."}</p>
 <section className="mt-8"><h2 className="text-lg font-bold">{en?"Browse by category":"تصفح حسب التصنيف"}</h2><div className="mt-3 flex flex-wrap gap-2">{categories.map(category=><Link key={category.id} href={localizedPath("/books/category/"+category.slug,locale)} className="rounded-full border border-[var(--line)] px-3 py-2 text-sm hover:bg-[var(--surface)]">{category.parent_name_en?category.parent_name_en+" / ":""}{en?category.name_en:category.name_ar||category.name_en}</Link>)}</div></section>
 {books.length?<>{featured.length?<section className="mt-10"><h2 className="mb-5 text-2xl font-black">{en?"Top 5 by engagement · last 30 days":"أفضل 5 حسب المشاهدات والنقرات · آخر 30 يوماً"}</h2><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{featured.map(book=><AffiliateProductCard key={book.id} product={book} locale={locale}/>)}</div></section>:null}
 {recent.length?<section className="mt-12"><h2 className="mb-5 text-2xl font-black">{en?"5 recently added":"5 كتب أضيفت مؤخراً"}</h2><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{recent.map(book=><AffiliateProductCard key={book.id} product={book} locale={locale}/>)}</div></section>:null}
 {remaining.length?<section className="mt-12"><h2 className="mb-5 text-2xl font-black">{en?"More Amazon books":"المزيد من كتب أمازون"}</h2><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{remaining.map(book=><AffiliateProductCard key={book.id} product={book} locale={locale}/>)}</div></section>:null}</>:<div className="mt-10 rounded-2xl bg-[#eee2ce] p-8 text-[#1c3451]">{en?"Affiliate books will be added here soon.":"ستتم إضافة كتب العمولة هنا قريبًا."}</div>}
 <p className="mt-5 text-xs leading-6 text-[var(--muted)]">{en?"As an Amazon Associate I earn from qualifying purchases.":"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p><Link href={localizedPath("/",locale)} className="btn btn-outline mt-8">{en?"Back to home":"العودة للرئيسية"}</Link></main>;
}