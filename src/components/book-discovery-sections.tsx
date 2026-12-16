import Link from "next/link";
import type { BookHighlightItem } from "@/lib/book-engagement";
import { localizedPath } from "@/lib/locale";

function BookRow({title,items,locale,metric}:{title:string;items:BookHighlightItem[];locale:"ar"|"en";metric?:"views"|"clicks"}) {
  if (!items.length) return null;
  const en=locale==="en";
  return <section className="section"><div className="container">
    <h2 className="mb-6 text-2xl font-black">{title}</h2>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {items.map(book=>{
        const href=localizedPath(book.source==="own"?"/books/"+book.slug:"/amazon-books/"+book.slug,locale);
        const count=metric==="views"?book.views:metric==="clicks"?book.clicks:0;
        return <article key={book.source+"-"+book.slug} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <Link href={href} className="block">
            <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] p-3">
              {book.image_url?<img src={book.image_url} alt={book.title} className="h-full w-full object-contain"/>:<span className="text-4xl font-black text-[#1c3451]">MO</span>}
            </div>
            <div className="p-4"><p className="text-xs text-[var(--muted)]">{book.source==="own"?(en?"Mohand Osman":"كتاب خاص"):(en?"Amazon selection":"كتاب عمولة")}</p><h3 className="mt-2 font-bold">{book.title}</h3>
              {metric?<p className="mt-3 text-xs text-[var(--muted)]">{count.toLocaleString()} {metric==="views"?(en?"page visits":"زيارة للكتاب"):(en?"Amazon clicks":"نقرة إلى أمازون")}</p>:<span className="mt-3 inline-block text-sm font-bold">{en?"Featured book →":"كتاب مميز ←"}</span>}
            </div>
          </Link>
        </article>;
      })}
    </div>
  </div></section>;
}

export function BookDiscoverySections({collections,locale}:{collections:{featured:BookHighlightItem[];mostViewed:BookHighlightItem[];mostClicked:BookHighlightItem[]};locale:"ar"|"en"}) {
  const en=locale==="en";
  return <>
    <BookRow title={en?"Featured books":"كتب مختارة"} items={collections.featured} locale={locale}/>
    <BookRow title={en?"Most visited books":"الكتب الأكثر زيارة"} items={collections.mostViewed} locale={locale} metric="views"/>
    <BookRow title={en?"Most clicked on Amazon":"الأكثر نقراً للانتقال إلى أمازون"} items={collections.mostClicked} locale={locale} metric="clicks"/>
  </>;
}
