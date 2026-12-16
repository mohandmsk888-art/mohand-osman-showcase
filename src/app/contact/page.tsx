import Link from "next/link";
import { getLocale, localizedPath } from "@/lib/locale";
import { ContactMessageForm } from "@/components/contact-message-form";

export async function generateMetadata() {
  const locale = await getLocale();
  const en = locale === "en";
  return {
    title: en ? "Contact Mohand Osman" : "تواصل مع Mohand Osman",
    description: en
      ? "Contact Mohand Osman about TeeLoom designs, books, website questions, or creative collaboration."
      : "تواصل مع Mohand Osman بشأن تصاميم TeeLoom والكتب والاستفسارات حول الموقع أو التعاون الإبداعي.",
    alternates: { canonical: localizedPath("/contact", locale) },
  };
}

export default async function Contact() {
  const locale = await getLocale();
  const en = locale === "en";
  return (
    <main className="container section max-w-3xl">
      <p className="kicker">CONTACT</p>
      <h1 className="title mt-4">{en ? "Let's connect" : "يسعدني تواصلك"}</h1>
      <p className="mt-5 leading-8 text-[var(--muted)]">
        {en
          ? "For questions about Mohand Osman Showcase, TeeLoom designs, books, website feedback, or a possible creative collaboration, send a message using the private contact form below."
          : "للاستفسارات حول موقع Mohand Osman Showcase أو تصاميم TeeLoom أو الكتب أو ملاحظات الموقع أو فرص التعاون الإبداعي، يمكنك إرسال رسالة عبر النموذج الخاص أدناه."}
      </p>

      <ContactMessageForm locale={locale} />

      <section className="mt-9">
        <h2 className="text-xl font-semibold">
          {en ? "How to make your message helpful" : "كيف تجعل رسالتك واضحة؟"}
        </h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "Include the page address or product title, explain what you would like to know, and mention whether your message is about a book, a TeeLoom design, or the website. If you are reporting a display problem, describe what you expected to see and what appeared instead. Please do not include passwords, full payment-card details, or other sensitive financial information."
            : "يرجى تضمين رابط الصفحة أو اسم المنتج، وشرح ما تريد معرفته، وتوضيح ما إذا كانت رسالتك عن كتاب أو تصميم من TeeLoom أو الموقع نفسه. وإذا كنت تبلغ عن مشكلة في العرض، فاشرح ما كنت تتوقع ظهوره وما ظهر بالفعل. لا تضع كلمات المرور أو بيانات بطاقات الدفع أو معلومات مالية حساسة في الرسالة."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          {en ? "Questions about Amazon orders" : "الاستفسارات المتعلقة بطلبات Amazon"}
        </h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "Mohand Osman Showcase is an independent product showcase. It does not sell products directly, accept orders, process payments, arrange delivery, or manage returns. For an order, delivery, current price, stock, payment, or return, please contact Amazon customer service or the retailer shown on the relevant listing."
            : "موقع Mohand Osman Showcase هو موقع مستقل لعرض المنتجات. لا يبيع المنتجات مباشرة، ولا يستقبل الطلبات أو يعالج المدفوعات أو يرتب الشحن أو يدير عمليات الإرجاع. للاستفسار عن طلب أو شحن أو سعر حالي أو توفر منتج أو دفع أو إرجاع، يرجى التواصل مع خدمة عملاء Amazon أو المتجر الظاهر في صفحة المنتج."}
        </p>
      </section>
      <Link href={localizedPath("/", locale)} className="mt-8 inline-block text-sm underline">
        {en ? "Back to home" : "العودة إلى الرئيسية"}
      </Link>
    </main>
  );
}
