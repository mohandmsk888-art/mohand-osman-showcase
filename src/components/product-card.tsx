import Link from "next/link";
import type { ShowcaseProduct } from "@/lib/products";
import { TshirtMockup } from "@/components/tshirt-mockup";
export default function ProductCard({product,locale="ar",previewAudience}:{product:ShowcaseProduct;locale?:"ar"|"en";previewAudience?:"men"|"women"|"children"}){
 const isShirt=product.product_type==="tshirt";const en=locale==="en";const title=en?(product.title_en || product.title):product.title;const description=en?(product.short_description_en || product.short_description):product.short_description;
 return <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
  <Link href={`/${isShirt?"tshirts":"books"}/${product.slug}`} className="block">
   {isShirt ? <TshirtMockup key={product.slug} designUrl={product.image_urls[0]} colors={product.tshirt_colors} locale={locale} audience={product.tshirt_audience} previewAudience={previewAudience} single showOptions={false} /> : <div className="flex aspect-[2/3] items-center justify-center bg-[#eee2ce] text-[#1c3451]">{product.image_urls[0] ? <img src={product.image_urls[0]} alt={product.seo_metadata?.[en?"en":"ar"]?.imageAlt || title} className="h-full w-full object-contain"/> : <span className="text-5xl font-black">MO</span>}</div>}
   <div className="p-5"><p className="text-xs text-[var(--muted)]">{product.brand_name}</p><h2 className="mt-2 font-bold">{title}</h2><p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{description}</p><span className="mt-4 inline-block text-sm font-bold">{en?"Product details →":"تفاصيل المنتج ←"}</span></div>
  </Link>
 </article>;
}
