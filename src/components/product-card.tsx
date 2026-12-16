import Link from "next/link";
import type { ShowcaseProduct } from "@/lib/products";
import { localizedPath } from "@/lib/locale-path";
import { TshirtMockup } from "@/components/tshirt-mockup";
function safeAmazonUrl(value:string|null):string|null {
 if(!value)return null;
 try {const url=new URL(value);if(url.protocol!=="https:")return null;const host=url.hostname.toLowerCase();const allowed=["amazon.com","amazon.co.uk","amazon.eg","amazon.sa","amazon.ae"];if(!allowed.some(domain=>host===domain||host.endsWith("."+domain)))return null;return url.toString();}catch{return null;}
}
export default function ProductCard({product,locale="ar"}:{product:ShowcaseProduct;locale?:"ar"|"en"}){
 const isShirt=product.product_type==="tshirt";const en=locale==="en";const title=en?(product.title_en || product.title):product.title;const description=en?(product.short_description_en || product.short_description):product.short_description;
 const amazonUrl=!isShirt?safeAmazonUrl(product.amazon_url):null;
 const amazonHref=amazonUrl?"/go/amazon?url="+encodeURIComponent(amazonUrl)+"&bookSlug="+encodeURIComponent(product.slug)+"&bookSource=own":null;
 return <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
  {isShirt ? <Link href={localizedPath(`/tshirts/${product.slug}`, locale)} className="block">
   <TshirtMockup designUrl={product.image_urls[0]} colors={product.tshirt_colors} locale={locale} audience={product.tshirt_audience} showOptions={false} />
   <div className="p-5"><p className="text-xs text-[var(--muted)]">{product.brand_name}</p><h2 className="mt-2 font-bold">{title}</h2><p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{description}</p><span className="mt-4 inline-block text-sm font-bold">{en?"Product details →":"تفاصيل المنتج ←"}</span></div>
  </Link> : <>
   <Link href={localizedPath(`/books/${product.slug}`, locale)} className="block">
    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] text-[#1c3451] p-3">{product.image_urls[0] ? <img src={product.image_urls[0]} alt={product.seo_metadata?.[en?"en":"ar"]?.imageAlt || title} className="h-full w-full object-contain"/> : <span className="text-5xl font-black">MO</span>}</div>
   </Link>
   <div className="p-4"><p className="text-xs text-[var(--muted)]">{product.category || product.brand_name}</p><Link href={localizedPath(`/books/${product.slug}`, locale)} className="mt-2 block font-bold">{title}</Link><p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
    <div className="mt-4 flex flex-wrap gap-2">
     <Link href={localizedPath(`/books/${product.slug}`, locale)} className="inline-flex items-center rounded-full border border-[var(--line)] px-3 py-2 text-sm font-bold">{en?"Product details →":"تفاصيل المنتج ←"}</Link>
     {amazonHref?<a href={amazonHref} target="_blank" rel="nofollow sponsored noopener" className="inline-flex items-center rounded-full bg-[#18202b] px-3 py-2 text-sm font-bold !text-white hover:!text-white visited:!text-white">{en?"View on Amazon ↗":"عرض على أمازون ↗"}</a>:null}
    </div>
   </div>
  </>}
 </article>;
}
