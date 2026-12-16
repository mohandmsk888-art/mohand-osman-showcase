import {notFound} from "next/navigation";import {getPublishedProduct} from "@/lib/products";import {amazonProductUrl} from "@/lib/amazon";import Link from "next/link";import {getLocale,localizedPath} from "@/lib/locale";import {seoDescription,seoTitle} from "@/lib/seo-metadata";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const locale=await getLocale();
  const {slug}=await params;
  const product=await getPublishedProduct(slug);
  if(!product || product.product_type!=="book" || product.brand_slug!=="mohand-osman") return {title:"Book"};
  const en = locale === "en";
  const seo=product.seo_metadata?.[locale];
  const title=seoTitle(seo?.title || (en ? product.title_en || product.title : product.title),43);
  const description=seoDescription(
    seo?.description || (en ? product.short_description_en || product.short_description : product.short_description),
    en ? "Discover this book by Mohand Osman and explore its key details." : "اكتشف هذا الكتاب من Mohand Osman وتعرّف على أبرز تفاصيله."
  );
  const canonical = localizedPath(`/books/${product.slug}`,locale);
  const image = product.image_urls[0];
  return {
    title,
    description,
    keywords: seo?.keywords,
    alternates: { canonical },
    openGraph: {type:"article",title,description,url:canonical,images:image?[{url:image,alt:seo?.imageAlt||title}]:[]},
    twitter: {card:image?"summary_large_image":"summary",title,description,images:image?[image]:[]},
  };
}
export default async function BookDetails({params}:{params:Promise<{slug:string}>}){const locale=await getLocale();const en=locale==="en";const {slug}=await params;const product=await getPublishedProduct(slug);if(!product||product.product_type!=="book"||product.brand_slug!=="mohand-osman")notFound();const amazonUrl=amazonProductUrl(product.amazon_url);const title=en?(product.title_en || product.title):product.title;const description=en?(product.short_description_en || product.short_description):product.short_description;const outboundUrl=amazonUrl?`/go/amazon?url=${encodeURIComponent(amazonUrl)}&bookSlug=${encodeURIComponent(product.slug)}&bookSource=own`:null;const canonical=`https://mohand-osman-showcase.vercel.app/${locale}/books/${product.slug}`;const structuredData={"@context":"https://schema.org","@type":"Book","name":title,"description":description,"image":product.image_urls,"author":{"@type":"Person","name":"Mohand Osman"},"genre":product.category,"url":canonical,"inLanguage":locale};return <main className="container section"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/><Link href={localizedPath("/books",locale)} className="text-sm text-[var(--muted)]">{en?"← Back to books":"← العودة إلى الكتب"}</Link><div className="mt-8 grid gap-10 md:grid-cols-2"><div className="flex aspect-[2/3] items-center justify-center overflow-hidden rounded-2xl bg-[#eee2ce] p-0">{product.image_urls[0]?<img src={product.image_urls[0]} alt={product.seo_metadata?.[en?"en":"ar"]?.imageAlt || title} className="h-full w-full rounded-2xl object-cover object-center"/>:<div className="flex aspect-[2/3] w-full items-center justify-center text-6xl font-black text-[#1c3451]">MO</div>}</div><div><p className="kicker">MOHAND OSMAN / BOOK</p><h1 className="title mt-4">{title}</h1><p className="mt-5 leading-8 text-[var(--muted)]">{description}</p><p className="mt-5 leading-8">{product.category}</p>{outboundUrl&&<a href={outboundUrl} target="_blank" rel="nofollow sponsored noopener" className="btn btn-dark mt-8">{en?"Discover on Amazon ↗":"اكتشف الكتاب على أمازون ↗"}</a>}<p className="mt-4 text-xs text-[var(--muted)]">{en?"Final price and availability are shown on Amazon.":"السعر والتوفر النهائيان حسب صفحة أمازون."}</p></div></div></main>}