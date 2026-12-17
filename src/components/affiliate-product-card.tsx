import Link from "next/link";
import type { AffiliateProduct } from "@/lib/affiliate";
import { affiliateOutboundUrl } from "@/lib/affiliate";
import { localizedPath } from "@/lib/locale-path";
import { amazonProductCategoryLabel, amazonProductSubcategoryLabel } from "@/lib/amazon-product-categories";
export function AffiliateProductCard({product,locale="ar"}:{product:AffiliateProduct;locale?:"ar"|"en"}) {
  const en=locale==="en"; const href=affiliateOutboundUrl(product);
  if (!href) return null;
  const title=en?(product.title_en||product.title):product.title;
  const description=en?(product.description_en||product.description):product.description;
  const isBook=product.section==="books";
  const outboundHref=`/go/amazon?url=${encodeURIComponent(href)}`;
  const media=<div className={isBook?"flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee2ce] p-3 text-[#1c3451]":"flex aspect-square items-center justify-center bg-[#f3f2ef] text-[#1c3451]"}>
    {product.image_url?<img src={product.image_url} alt={title} className={isBook?"h-full w-full object-contain":"h-full w-full object-cover"}/>:<span className="px-4 text-center text-3xl font-black">{isBook?"BOOK":"AMAZON"}</span>}
  </div>;
  const details=<div className="p-4"><p className="text-xs text-[var(--muted)]">{isBook?(product.category||"Amazon Books"):amazonProductCategoryLabel(product.category,locale)}</p>{!isBook&&product.subcategory?<p className="mt-1 text-xs font-semibold text-[var(--muted)]">{amazonProductSubcategoryLabel(product.category,product.subcategory,locale)}</p>:null}<h3 className="mt-2 font-bold">{title}</h3>{!isBook&&product.amazon_rating!==null?<p className="mt-2 text-xs font-semibold text-[var(--muted)]">★ {Number(product.amazon_rating).toFixed(1)} / 5{product.amazon_review_count!==null? ` · ${product.amazon_review_count.toLocaleString(en?"en-US":"ar-EG")} ${en?"reviews":"مراجعة"}`:""}{product.amazon_monthly_bought!==null? ` · ${product.amazon_monthly_bought.toLocaleString(en?"en-US":"ar-EG")} ${en?"bought/month":"شراء شهريًا"}`:""}</p>:null}{description?<p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{description}</p>:null}<span className="mt-4 inline-block text-sm font-bold">{isBook?(en?"Explore book →":"استكشف الكتاب ←"):(en?"View on Amazon ↗":"عرض على أمازون ←")}</span></div>;
  return <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
    {isBook ? <Link href={localizedPath("/amazon-books/"+product.slug, locale)} className="block">{media}{details}</Link> : <a href={outboundHref} target="_blank" rel="nofollow sponsored noopener" className="block">{media}{details}</a>}
  </article>;
}
