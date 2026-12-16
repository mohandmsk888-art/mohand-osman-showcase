import {getLocale, localizedPath} from "@/lib/locale";

export async function generateMetadata(){
  const locale=await getLocale();
  const en=locale==="en";
  return {
    title:en?"Terms and Conditions":"الشروط والأحكام",
    description:en
      ?"Read the terms for using this independent product showcase, including content accuracy, external retailer links, purchases, and intellectual property."
      :"اقرأ شروط استخدام موقع عرض المنتجات المستقل، بما يشمل دقة المحتوى وروابط المتاجر الخارجية والشراء والملكية الفكرية.",
    alternates:{canonical:localizedPath("/legal/terms",locale)}
  };
}

export default async function Terms(){
  const en=(await getLocale())==="en";
  return (
    <main className="container section max-w-3xl">
      <h1 className="title">{en?"Terms and Conditions":"الشروط والأحكام"}</h1>
      <p className="mt-6 leading-9 text-[var(--muted)]">
        {en
          ?"These Terms and Conditions apply to your use of Mohand Osman Showcase. By browsing the website, you agree to use it lawfully and in a way that does not interfere with the website, its services, or other visitors."
          :"تنطبق هذه الشروط والأحكام على استخدامك لموقع Mohand Osman Showcase. بتصفح الموقع، فإنك توافق على استخدامه بصورة قانونية وبطريقة لا تعطل الموقع أو خدماته أو تجربة الزوار الآخرين."}
      </p>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Purpose of this website":"الغرض من الموقع"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"This website is an informational showcase for selected books and product designs. It is not an online store. It does not accept orders, take payments, arrange shipping, or process returns. Product descriptions and images are provided to help visitors explore listings and may not include every detail supplied by the retailer or publisher."
            :"هذا الموقع منصة معلوماتية لعرض مجموعة مختارة من الكتب وتصاميم المنتجات، وليس متجرًا إلكترونيًا. لا يستقبل الطلبات ولا يتلقى المدفوعات ولا يرتب الشحن ولا يعالج عمليات الإرجاع. تُعرض أوصاف المنتجات وصورها لمساعدة الزائر على استكشاف العروض، وقد لا تتضمن جميع التفاصيل التي يقدمها المتجر أو الناشر."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Product information and availability":"معلومات المنتجات ومدى توفرها"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"We aim to present information clearly, but titles, descriptions, images, formats, prices, stock, and availability may change. The retailer's product page is the source to check for current price, edition, delivery options, seller details, and purchase conditions. Please review those details before making a purchase."
            :"نسعى إلى عرض المعلومات بوضوح، لكن العناوين والأوصاف والصور والصيغ والأسعار والمخزون ومدى التوفر قد تتغير. صفحة المنتج لدى المتجر هي المرجع للتحقق من السعر الحالي والطبعة وخيارات التوصيل وبيانات البائع وشروط الشراء. يرجى مراجعة هذه التفاصيل قبل الشراء."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Third-party websites and purchases":"المواقع الخارجية وعمليات الشراء"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Links may direct you to Amazon or other third-party websites. Opening those links and making a purchase is your choice. External websites are governed by their own terms, privacy policies, customer-service processes, and transaction rules. The showcase does not control those services and is not a party to transactions completed with a retailer."
            :"قد تقود الروابط إلى Amazon أو إلى مواقع أطراف ثالثة أخرى. فتح هذه الروابط وإتمام عملية شراء قرار يعود إليك. تخضع المواقع الخارجية لشروطها وسياسات الخصوصية وإجراءات خدمة العملاء وقواعد المعاملات الخاصة بها. لا يتحكم موقع العرض في تلك الخدمات ولا يُعد طرفًا في المعاملات التي تتم لدى المتجر."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Acceptable use and intellectual property":"الاستخدام المقبول والملكية الفكرية"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"You may browse the website for personal, lawful purposes. You must not attempt to disrupt its operation, bypass access controls, misuse its forms or endpoints, or copy and republish website content in a way that infringes applicable rights. Names, marks, book covers, and product images may belong to their respective owners."
            :"يمكنك تصفح الموقع لأغراض شخصية ومشروعة. لا يجوز محاولة تعطيل تشغيله أو تجاوز ضوابط الوصول أو إساءة استخدام النماذج أو واجهات الخدمة أو نسخ محتواه وإعادة نشره بطريقة تنتهك الحقوق المعمول بها. قد تكون الأسماء والعلامات وأغلفة الكتب وصور المنتجات مملوكة لأصحابها."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Changes and contact":"التعديلات والتواصل"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Website content and these terms may be updated as the showcase changes. Continued use after an update means you are viewing the current version. If you have a question about these terms or the website, use the Contact page."
            :"قد يتم تحديث محتوى الموقع وهذه الشروط مع تطور منصة العرض. استمرارك في استخدام الموقع بعد التحديث يعني اطلاعك على النسخة الحالية. إذا كان لديك استفسار حول هذه الشروط أو الموقع، يرجى استخدام صفحة التواصل."}
        </p>
      </section>
    </main>
  );
}