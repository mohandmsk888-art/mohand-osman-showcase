import Link from "next/link";
import {getLocale} from "@/lib/locale";

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  return {
    title: en ? "Contact Mohand Osman" : "تواصل مع Mohand Osman",
    description: en
      ? "Get in touch with Mohand Osman about TeeLoom designs, books, website questions, or creative collaboration."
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
          ? "For general questions about Mohand Osman Showcase, TeeLoom T-shirt designs, books, or a possible creative collaboration, you can contact me by email."
          : "للاستفسارات العامة حول موقع Mohand Osman Showcase أو تصاميم تيشيرتات TeeLoom أو الكتب أو فرص التعاون الإبداعي، يمكنك التواصل معي عبر البريد الإلكتروني."}
      </p>
      <a className="btn btn-dark mt-7" href="mailto:mohandmsk888@gmail.com">
        {en ? "Email Mohand Osman" : "مراسلة Mohand Osman"}
      </a>
      <p className="mt-8 leading-8 text-[var(--muted)]">
        {en
          ? "If your question concerns an order, delivery, current price, or product availability on Amazon, please check the relevant Amazon listing. This showcase does not take orders or process payments; those services are handled by the retailer."
          : "إذا كان سؤالك يتعلق بطلب أو شحن أو سعر حالي أو توفر منتج على Amazon، فيرجى مراجعة صفحة المنتج لدى Amazon. هذا الموقع لا يستقبل الطلبات ولا يعالج المدفوعات؛ يتولى المتجر الخارجي هذه الخدمات."}
      </p>
      <p className="mt-5 text-sm text-[var(--muted)]">
        {en
          ? "Please include the relevant page or product title in your message so your inquiry is easier to understand."
          : "يرجى ذكر الصفحة أو اسم المنتج المعني في رسالتك حتى يكون الاستفسار واضحًا."}
      </p>
      <Link href="/" className="mt-8 inline-block text-sm underline">
        {en ? "Back to home" : "العودة إلى الرئيسية"}
      </Link>
    </main>
  );
}