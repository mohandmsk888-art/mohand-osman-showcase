import {getLocale, localizedPath} from "@/lib/locale";

export async function generateMetadata(){
  const locale=await getLocale();
  const en=locale==="en";
  return {
    title:en?"Amazon Disclaimer":"إخلاء مسؤولية أمازون",
    description:en
      ?"Read the Amazon Associates disclosure and understand how affiliate links, retailer transactions, prices, and product information work on this independent showcase."
      :"اقرأ إفصاح Amazon Associates وتعرّف على آلية روابط العمولة ومعاملات المتجر والأسعار ومعلومات المنتجات في موقع العرض المستقل.",
    alternates:{canonical:localizedPath("/legal/amazon-disclaimer",locale)}
  };
}

export default async function Disclaimer(){
  const en=(await getLocale())==="en";
  return (
    <main className="container section max-w-3xl">
      <h1 className="title">{en?"Amazon Disclaimer":"إخلاء مسؤولية أمازون"}</h1>
      <p className="mt-6 leading-9 text-[var(--muted)]">
        {en
          ?"Mohand Osman Showcase is an independent website. It is not owned by, operated by, affiliated with, endorsed by, or sponsored by Amazon. Amazon's name and marks belong to their respective owners. References to Amazon are used only to identify the external retailer."
          :"موقع Mohand Osman Showcase موقع مستقل، ولا تملكه Amazon ولا تديره ولا يتبعها أو يمثلها أو يحظى برعايتها أو تأييدها. تعود أسماء وعلامات Amazon إلى أصحابها. ويُستخدم اسم Amazon هنا للتعريف بالمتجر الخارجي فقط."}
      </p>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Amazon Associates disclosure":"إفصاح Amazon Associates"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"As an Amazon Associate I earn from qualifying purchases."
            :"بصفتي مشاركًا في Amazon Associates، أكسب من عمليات الشراء المؤهلة."}
        </p>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Some links on this website are affiliate links. If you follow an affiliate link and complete an eligible purchase, the website may receive a commission. The presence of an affiliate link does not mean that Amazon or a product publisher sponsors or endorses this website."
            :"بعض الروابط الموجودة في هذا الموقع هي روابط تسويق بالعمولة. إذا انتقلت عبر رابط عمولة وأتممت عملية شراء مؤهلة، فقد يحصل الموقع على عمولة. وجود رابط عمولة لا يعني أن Amazon أو ناشر المنتج يرعى هذا الموقع أو يؤيده."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Prices, products, and retailer responsibility":"الأسعار والمنتجات ومسؤولية المتجر"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Product details, descriptions, images, prices, promotions, formats, and availability may change without notice. The information shown here is for discovery and general reference; always confirm current details on the Amazon listing before ordering. Amazon or the relevant seller is responsible for the transaction, payment, shipping, customer service, and returns under its applicable policies."
            :"قد تتغير تفاصيل المنتجات وأوصافها وصورها وأسعارها وعروضها وصيغها ومدى توفرها دون إشعار. المعلومات المعروضة هنا مخصصة للاستكشاف والاطلاع العام؛ لذا تحقق دائمًا من التفاصيل الحالية في صفحة المنتج على Amazon قبل الطلب. تتولى Amazon أو البائع المعني مسؤولية المعاملة والدفع والشحن وخدمة العملاء والإرجاع وفق السياسات المعمول بها."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Independent product information":"معلومات المنتجات المستقلة"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"This showcase provides its own presentation of selected books and products. It does not guarantee that every detail on this page is complete or that a listing will remain available. Please use the retailer's listing as the final reference for product specifications and purchase terms."
            :"يقدم موقع العرض طريقة مستقلة لعرض مجموعة مختارة من الكتب والمنتجات. ولا يضمن اكتمال كل التفاصيل الواردة في هذه الصفحات أو استمرار توفر أي عرض. يرجى اعتماد صفحة المتجر مرجعًا نهائيًا لمواصفات المنتج وشروط الشراء."}
        </p>
      </section>
    </main>
  );
}