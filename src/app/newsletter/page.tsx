import {getLocale, localizedPath} from "@/lib/locale";

export async function generateMetadata() {
  const locale = await getLocale();
  const en = locale === "en";
  return {
    title: en ? "TeeLoom and Book Newsletter" : "النشرة البريدية",
    description: en
      ? "Learn what to expect from occasional TeeLoom design updates, new books by Mohand Osman, and creative project news."
      : "تعرف على تحديثات تصاميم TeeLoom والكتب الجديدة والمشروعات الإبداعية التي تتناولها النشرة البريدية.",
    alternates: { canonical: localizedPath("/newsletter", locale) },
  };
}

export default async function Newsletter() {
  const en = (await getLocale()) === "en";
  return (
    <main className="container section max-w-2xl">
      <p className="kicker">NEWSLETTER</p>
      <h1 className="title mt-4">{en ? "Design and book updates" : "جديد التصاميم والكتب"}</h1>
      <p className="mt-5 leading-8 text-[var(--muted)]">
        {en
          ? "The newsletter is planned as an occasional note for readers and visitors who want to keep up with the creative work featured on this website. Updates may include newly presented TeeLoom T-shirt designs, books by Mohand Osman, and selected news about ongoing creative projects."
          : "النشرة البريدية مخصصة لإرسال تحديثات متباعدة للقراء والزوار الراغبين في متابعة الأعمال الإبداعية المعروضة على الموقع. وقد تشمل التحديثات تصميمات TeeLoom الجديدة والكتب التي يقدمها Mohand Osman وأخبارًا مختارة عن المشروعات الإبداعية."}
      </p>

      <section className="mt-7">
        <h2 className="text-lg font-bold">{en ? "What you can expect" : "ما الذي يمكن توقعه؟"}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-8 text-[var(--muted)]">
          <li>{en ? "Highlights of newly added TeeLoom designs." : "أبرز تصميمات TeeLoom التي تضاف إلى الموقع."}</li>
          <li>{en ? "News about books and new titles presented in the books section." : "أخبار الكتب والعناوين الجديدة في قسم الكتب."}</li>
          <li>{en ? "Occasional updates about creative projects featured on the showcase." : "تحديثات متباعدة حول المشروعات الإبداعية المعروضة."}</li>
        </ul>
      </section>

      <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-6">
        <h2 className="font-bold">{en ? "Subscriptions are not active yet" : "الاشتراك غير مفعّل حاليًا"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ? "Email signup will become available only after an email provider, clear consent, secure storage, and an unsubscribe process have been configured. No email addresses are collected or stored by this page in its current version."
            : "سيصبح الاشتراك بالبريد متاحًا بعد إعداد مزود إرسال البريد والموافقة الواضحة والتخزين الآمن وآلية إلغاء الاشتراك. لا تجمع هذه الصفحة عناوين البريد الإلكتروني أو تحفظها في نسختها الحالية."}
        </p>
        <label className="mt-5 block text-sm font-bold" htmlFor="email">{en ? "Email address" : "البريد الإلكتروني"}</label>
        <input id="email" type="email" disabled placeholder={en ? "Available after email setup" : "سيُفعّل بعد ربط مزود البريد"} className="mt-3 w-full rounded-xl border p-3 text-sm" />
        <button disabled className="btn btn-dark mt-4 opacity-50">{en ? "Subscribe (not active yet)" : "الاشتراك (غير مفعّل بعد)"}</button>
      </div>
    </main>
  );
}