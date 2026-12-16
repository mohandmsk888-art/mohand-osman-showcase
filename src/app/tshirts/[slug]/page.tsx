import {notFound} from "next/navigation";import {getPublishedProduct} from "@/lib/products";import {amazonProductUrl} from "@/lib/amazon";import Link from "next/link";import {getLocale,localizedPath} from "@/lib/locale";import {TshirtMockup} from "@/components/tshirt-mockup";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const locale=await getLocale();
  const en=locale==="en";
  const {slug}=await params;
  const product=await getPublishedProduct(slug);
  if(!product || product.product_type!=="tshirt" || product.brand_slug!=="teeloom") return {title: en ? "Product" : "المنتج"};
  const seo=product.seo_metadata?.[en ? "en" : "ar"];
  const title=seo?.title || product.seo_title || (en ? (product.title_en || product.title) : product.title);
  const description=seo?.description || product.seo_description || (en ? (product.short_description_en || product.short_description) : product.short_description);
  const canonical = localizedPath(`/tshirts/${product.slug}`,locale);
  const image = product.image_urls[0];
  return {
    title,
    description,
    keywords:seo?.keywords,
    alternates:{canonical},
    openGraph:{type:"website",title,description,url:canonical,images:image?[{url:image,alt:seo?.imageAlt||title}]:[]},
    twitter:{card:image?"summary_large_image":"summary",title,description,images:image?[image]:[]}
  };
}
export default async function ShirtDetails({params}:{params:Promise<{slug:string}>}){const locale=await getLocale();const en=locale==="en";const {slug}=await params;const product=await getPublishedProduct(slug);if(!product||product.product_type!=="tshirt"||product.brand_slug!=="teeloom")notFound();const amazonUrl=amazonProductUrl(product.amazon_url);const title=en?(product.title_en || product.title):product.title;const description=en?(product.short_description_en || product.short_description):product.short_description;const collectionHref=localizedPath(product.tshirt_audience==="men"?"/tshirts":`/tshirts?audience=${product.tshirt_audience}`,locale);const canonical=`https://mohand-osman-showcase.vercel.app/${locale}/tshirts/${product.slug}`;const structuredData={"@context":"https://schema.org","@type":"Product","name":title,"description":description,"image":product.image_urls,"brand":{"@type":"Brand","name":"TeeLoom"},"category":product.category,"url":canonical};return <main className="container section"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/><Link href={collectionHref} className="text-sm text-[var(--muted)]">{en?"← Back to TeeLoom collection":"← العودة إلى مجموعة TeeLoom"}</Link><div className="mt-8 grid gap-10 md:grid-cols-2"><TshirtMockup designUrl={product.image_urls[0]} colors={product.tshirt_colors} locale={locale} audience={product.tshirt_audience}/><div><p className="kicker">TEELOOM / PRODUCT</p><h1 className="title mt-4">{title}</h1><p className="mt-5 leading-8 text-[var(--muted)]">{description}</p><p className="mt-5 leading-8">{product.category}</p>{amazonUrl&&<a href={amazonUrl} target="_blank" rel="nofollow sponsored noopener" className="btn btn-orange mt-8">{en?"View on Amazon ↗":"شاهد المنتج على أمازون ↗"}</a>}<p className="mt-4 text-xs text-[var(--muted)]">{en?"Only the colors listed above are selected as available on Amazon. Final availability is confirmed on Amazon.":"الألوان المعروضة أعلاه هي فقط التي حددتها كمتاحة لهذا التصميم على أمازون. يُرجى تأكيد التوفر النهائي في صفحة أمازون."}</p></div></div></main>}