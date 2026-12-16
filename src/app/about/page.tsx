import {getLocale, localizedPath} from "@/lib/locale";

export async function generateMetadata() {
  const locale = await getLocale();
  const en = locale === "en";
  return {
    title: en ? "About the Showcase" : "عن الموقع",
    description: en
      ? "Discover the two creative sides of Mohand Osman Showcase: TeeLoom T-shirt designs and books by Mohand Osman."
      : "اكتشف جانبي Mohand Osman الإبداعيين: تصاميم تيشيرتات TeeLoom والكتب التي يقدمها Mohand Osman.",
    alternates: { canonical: localizedPath("/about", locale) },
  };
}

export default async function About() {
  const en = (await getLocale()) === "en";
  return (
    <main className="container section max-w-3xl">
      <p className="kicker">ABOUT THE SHOWCASE</p>
      <h1 className="title mt-4">{en ? "A creative space for designs and books" : "مساحة إبداعية للتصميم والكتب"}</h1>
      <p className="mt-6 leading-9 text-[var(--muted)]">
        {en
          ? "Mohand Osman Showcase brings together two independent creative directions: TeeLoom, a home for T-shirt designs, and a book collection presented under the Mohand Osman name. The website is designed to help visitors discover each collection, understand what is being presented, and continue to the relevant product page."
          : "يجمع موقع Mohand Osman Showcase بين مسارين إبداعيين مستقلين: TeeLoom لتصاميم التيشيرتات، ومجموعة من الكتب المقدمة باسم Mohand Osman. يهدف الموقع إلى مساعدة الزوار على اكتشاف المجموعات والتعرف على المنتجات ثم الانتقال إلى صفحة المنتج المناسبة."}
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-bold">{en ? "TeeLoom: T-shirt designs" : "TeeLoom: تصاميم التيشيرتات"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "TeeLoom is the apparel side of the showcase. Visitors can browse collections for men, women, and children, open individual designs, and review the product information and selected color options shown for each item."
            : "TeeLoom هو قسم الملابس في الموقع. يمكن للزوار تصفح مجموعات الرجال والنساء والأطفال، وفتح التصميمات الفردية، ومراجعة معلومات المنتج وخيارات الألوان المحددة لكل منتج."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">{en ? "Books and ideas" : "الكتب والأفكار"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "The books area presents titles published under the Mohand Osman name alongside selected books available through Amazon. Book pages provide the details available for each title and a route to the retailer when visitors want to learn more."
            : "يعرض قسم الكتب العناوين المنشورة باسم Mohand Osman إلى جانب كتب مختارة متاحة عبر Amazon. وتوفر صفحات الكتب المعلومات المتاحة عن كل عنوان ورابط الانتقال إلى المتجر لمن يرغب في معرفة المزيد."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">{en ? "An independent showcase" : "موقع استعراضي مستقل"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "This website is a discovery and presentation platform, not an online store. It does not operate a shopping cart or process payments. When a product is offered by an external retailer, visitors can follow its link and review the retailer's current information, terms, and availability."
            : "هذا الموقع منصة لاكتشاف المنتجات وعرضها، وليس متجرًا إلكترونيًا. لا يحتوي على سلة شراء ولا يعالج المدفوعات. عندما يكون المنتج متاحًا لدى متجر خارجي، يمكن للزائر الانتقال عبر رابطه ومراجعة المعلومات والشروط والتوفر لدى المتجر."}
        </p>
      </section>
    </main>
  );
}