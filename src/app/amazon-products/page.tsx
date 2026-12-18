import Link from "next/link";
import {getLocale,localizedPath} from "@/lib/locale";
import {affiliateProductsEnabled,listAffiliateProducts} from "@/lib/affiliate";
import {AffiliateProductCard} from "@/components/affiliate-product-card";
import {AmazonProductTabs} from "@/components/amazon-product-tabs";
import {AMAZON_PRODUCT_CATEGORIES,amazonProductCategoryLabel} from "@/lib/amazon-product-categories";

export const dynamic="force-dynamic";

export async function generateMetadata(){
  const locale=await getLocale();
  const en=locale==="en";
  const enabled=affiliateProductsEnabled();
  return {
    title:en?"Amazon Products":"منتجات أمازون",
    description:en?"Explore selected Amazon products across useful categories, browse featured finds, and follow links to current product details and availability.":"منتجات مختارة من تصنيفات متنوعة.",
    alternates:{canonical:localizedPath("/amazon-products",locale)},
    robots:enabled?{index:true,follow:true}:{index:false,follow:true}
  };
}

export default async function AmazonProducts({searchParams}:{searchParams:Promise<{category?:string}>}){
  const locale=await getLocale();
  const en=locale==="en";
  const enabled=affiliateProductsEnabled();
  const [items,params]=await Promise.all([listAffiliateProducts("products"),searchParams]);
  const requested=params.category||"";
  const active=AMAZON_PRODUCT_CATEGORIES.some(category=>category.value===requested)?requested:"";
  const categories=AMAZON_PRODUCT_CATEGORIES;
  const groups=categories.map(category=>{
    const group=items.filter(product=>product.category===category.value);
    return {
      value:category.value,
      label:en?category.en:category.ar,
      heading:amazonProductCategoryLabel(category.value,locale),
      content:<section className="mt-9">
        <h2 className="mb-4 text-xl font-black">{amazonProductCategoryLabel(category.value,locale)}</h2>
        {group.length
          ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">{group.map(product=><AffiliateProductCard key={product.id} product={product} locale={locale}/>)}</div>
          : <p className="rounded-xl bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">{en?"Products in this category are being curated.":"يجري تجهيز المنتجات المختارة لهذه الفئة."}</p>}
      </section>
    };
  });
  return <main className="container section">
    <p className="kicker">AMAZON / PRODUCTS</p>
    <h1 className="title mt-4">Amazon Products</h1>
    <p className="mt-4 max-w-2xl leading-8 text-[var(--muted)]">{en?"Browse selected Amazon products grouped into four clear categories.":"تصفح منتجات مختارة من أمازون ضمن أربع فئات رئيسية واضحة."}</p>
    {!enabled
      ? <div className="mt-10 rounded-2xl border border-dashed border-[var(--line)] p-10 text-center">
          <h2 className="text-2xl font-black">{en?"Coming soon":"قريبًا"}</h2>
          <p className="mt-3 text-[var(--muted)]">{en?"This section is ready and will open after the Amazon Associates product program is approved and configured.":"هذا القسم جاهز، وسيتم فتحه بعد قبول برنامج العمولة للمنتجات وإعداد حساب التتبع."}</p>
        </div>
      : <AmazonProductTabs
          categories={groups}
          initialCategory={active}
          basePath={localizedPath("/amazon-products",locale)}
          allLabel={en?"All":"الكل"}
          activeLabel="Selected category"
          inactiveLabel="Select category"
          disclosure={<p className="mt-5 text-xs leading-6 text-[var(--muted)]">{en?"As an Amazon Associate I earn from qualifying purchases.":"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}</p>}
        >
          {groups.map(category=><div key={category.value}>{category.content}</div>)}
        </AmazonProductTabs>}
    <Link href={localizedPath("/",locale)} className="btn btn-outline mt-8">{en?"Back to home":"العودة للرئيسية"}</Link>
  </main>;
}
