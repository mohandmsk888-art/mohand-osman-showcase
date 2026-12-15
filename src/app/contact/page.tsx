import Link from "next/link";
import {getLocale} from "@/lib/locale";

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  return {
    title: en ? "Contact Mohand Osman" : "تواصل مع Mohand Osman",
    description: en
      ? "Contact Mohand Osman about TeeLoom designs, books, website questions, or creative collaboration."
      : "تواصل مع Mohand Osman بشأن تصاميم TeeLoom والكتب والاستفسارات حول الموقع أو التعاون الإبداعي.",
    alternates: { canonical: "/contact" },
  };
}

export default async function Contact() {
  const en = (await getLocale()) === "en";
  return (
    <main className="container section max-w-3xl">
      <p className="kicker">CONTACT</p>
      <h1 className="title mt-4">{en ? "Let's connect" : "يسعدني تواصلك"}</h1>
      <p className="mt-5 leading-8 text-[var(--muted)]">
        {en
          ? "For general questions about Mohand Osman Showcase, TeeLoom T-shirt designs, books, or a possible creative collaboration, you can contact me by email. Messages about the website, product presentation, or an idea for a future project are welcome."
          : "للاستفسارات العامة حول موقع Mohand Osman Showcase أو تصاميم تيشيرتات TeeLoom أو الكتب أو فرص التعاون الإبداعي، يمكنك التواصل معي عبر البريد الإلكتروني. نرحب بالرسائل المتعلقة بالموقع أو طريقة عرض المنتجات أو أفكار المشاريع المستقبلية."}
      </p>
      <a className="btn btn-dark mt-7" href="mailto:mohandmsk888@gmail.com">
        {en ? "Email Mohand Osman" : "مراسلة Mohand Osman"}
      </a>

      <section className="mt-9">
        <h2 className="text-xl font-semibold">
          {en ? "How to make your message helpful" : "كيف تجعل رسالتك واضحة؟"}
        </h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "To help me understand your question, please include the page address or product title, explain what you would like to know, and mention whether your message is about a book, a TeeLoom design, or the website. If you are reporting a display problem, describe what you expected to see and what appeared instead. You may include a screenshot when it helps explain the issue."
            : "لمساعدتي على فهم استفسارك، يرجى تضمين رابط الصفحة أو اسم المنتج، وشرح ما تريد معرفته، وتوضيح ما إذا كانت رسالتك عن كتاب أو تصميم من TeeLoom أو الموقع نفسه. وإذا كنت تبلغ عن مشكلة في العرض، فاشرح ما كنت تتوقع ظهوره وما ظهر بالفعل. ويمكنك إرفاق صورة للشاشة إذا كانت ستوضح المشكلة."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          {en ? "Questions about Amazon orders" : "الاستفسارات المتعلقة بطلبات Amazon"}
        </h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "Mohand Osman Showcase is an independent product showcase. It does not sell products directly, accept orders, process payments, arrange delivery, or manage returns. If your question concerns an order, delivery, current price, stock, payment, or a return, please use Amazon customer service or the retailer shown on the relevant listing. Product details and availability can change on the retailer's website."
            : "موقع Mohand Osman Showcase هو موقع مستقل لعرض المنتجات. لا يبيع المنتجات مباشرة، ولا يستقبل الطلبات أو يعالج المدفوعات أو يرتب الشحن أو يدير عمليات الإرجاع. إذا كان سؤالك يتعلق بطلب أو شحن أو سعر حالي أو توفر منتج أو دفع أو إرجاع، فيرجى التواصل مع خدمة عملاء Amazon أو المتجر الظاهر في صفحة المنتج. قد تتغير تفاصيل المنتجات ومدى توفرها على موقع المتجر."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          {en ? "Creative projects and website feedback" : "المشاريع الإبداعية وملاحظات الموقع"}
        </h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "For collaboration ideas, questions about the presentation of a book or design, or suggestions that could make the showcase easier to use, send a short description by email. Please do not include passwords, full payment-card details, or other sensitive financial information in your message."
            : "لأفكار التعاون أو الاستفسارات حول طريقة عرض كتاب أو تصميم أو الاقتراحات التي قد تجعل استخدام الموقع أسهل، أرسل وصفًا مختصرًا عبر البريد الإلكتروني. يرجى عدم تضمين كلمات المرور أو بيانات بطاقات الدفع الكاملة أو أي معلومات مالية حساسة في رسالتك."}
        </p>
      </section>

      <p className="mt-7 text-sm text-[var(--muted)]">
        {en
          ? "Email: mohandmsk888@gmail.com. Please use a clear subject line so the purpose of your message is easy to identify."
          : "البريد الإلكتروني: mohandmsk888@gmail.com. يرجى اختيار عنوان واضح للرسالة حتى يسهل تحديد موضوعها."}
      </p>
      <Link href="/" className="mt-8 inline-block text-sm underline">
        {en ? "Back to home" : "العودة إلى الرئيسية"}
      </Link>
    </main>
  );
}
