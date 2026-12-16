import {getLocale, localizedPath} from "@/lib/locale";

export async function generateMetadata(){
  const locale=await getLocale();
  const en=locale==="en";
  return {
    title:en?"Privacy Policy":"سياسة الخصوصية",
    description:en
      ?"Learn how Mohand Osman Showcase uses visitor analytics, browser storage, and the private contact form, including how submitted messages are handled."
      :"تعرف على كيفية استخدام إحصائيات الزوار والتخزين في المتصفح ونموذج التواصل الخاص على موقع Mohand Osman Showcase.",
    alternates:{canonical:localizedPath("/legal/privacy",locale)}
  };
}

export default async function Privacy(){
  const en=(await getLocale())==="en";
  return (
    <main className="container section max-w-3xl">
      <h1 className="title">{en?"Privacy Policy":"سياسة الخصوصية"}</h1>
      <p className="mt-6 leading-9 text-[var(--muted)]">
        {en
          ?"Mohand Osman Showcase uses limited website analytics to understand general site activity and maintain a live estimate of recent visitors. The site is a product showcase; visitors do not need to create an account or provide personal details to browse its pages."
          :"يستخدم موقع Mohand Osman Showcase إحصائيات محدودة لفهم نشاط الموقع بصورة عامة وعرض تقدير مباشر للزوار النشطين مؤخرًا. الموقع مخصص لعرض المنتجات، ولا يحتاج الزائر إلى إنشاء حساب أو تقديم بيانات شخصية لمجرد تصفح صفحاته."}
      </p>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Visitor statistics":"إحصائيات الزوار"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"When a visitor browses a public page, the browser creates or reuses a random visitor identifier in local storage. The site sends this identifier to its analytics endpoint with page-view activity. A small heartbeat is sent approximately every 30 seconds while the page remains open. The analytics database records the identifier, the latest activity time, and a page-view count. It also records limited engagement events for book-page views and Amazon-link clicks. Administrator browsing is excluded from these public analytics."
            :"عند تصفح صفحة عامة، ينشئ المتصفح معرّفًا عشوائيًا للزائر أو يعيد استخدام المعرّف المحفوظ في التخزين المحلي. يرسل الموقع هذا المعرّف إلى خدمة الإحصائيات مع نشاط مشاهدة الصفحة. كما تُرسل إشارة نشاط دورية كل 30 ثانية تقريبًا أثناء بقاء الصفحة مفتوحة. تسجل قاعدة بيانات الإحصائيات المعرّف ووقت آخر نشاط وعدد مشاهدات الصفحات، كما تسجل أحداث تفاعل محدودة مثل مشاهدة صفحات الكتب والنقر على روابط Amazon. لا تدخل زيارات لوحة الإدارة ضمن هذه الإحصائيات العامة."}
        </p>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"The live visitor figure counts identifiers with activity recorded during the last five minutes. It is an approximate activity measure, not a verified count of individual people. If browser storage is unavailable or analytics cannot connect, the visitor identifier may not be sent and the live figure may be unavailable."
            :"يعرض عداد الزوار المعرّفات التي سُجل لها نشاط خلال آخر خمس دقائق. وهو مؤشر تقريبي للنشاط وليس عددًا مؤكدًا للأشخاص المختلفين. إذا كان التخزين المحلي غير متاح أو تعذر الاتصال بخدمة الإحصائيات، فقد لا يُرسل معرّف الزائر وقد لا يظهر العدد المباشر."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Browser storage and language preference":"التخزين في المتصفح وتفضيل اللغة"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"The random visitor identifier is stored in your browser's local storage so the site can recognize the same browser on a later visit. The site also uses a browser cookie named site_locale to remember an Arabic language selection; English is the default language. You can remove locally stored site data and cookies through your browser settings. Clearing them may reset your saved language preference and cause a new visitor identifier to be created."
            :"يُحفظ معرّف الزائر العشوائي في التخزين المحلي للمتصفح حتى يتمكن الموقع من تمييز المتصفح نفسه عند زيارة لاحقة. ويستخدم الموقع أيضًا ملف تعريف ارتباط باسم site_locale لتذكر اختيار اللغة العربية؛ والإنجليزية هي اللغة الافتراضية. يمكنك حذف بيانات الموقع وملفات تعريف الارتباط من إعدادات المتصفح. وقد يؤدي حذفها إلى إعادة ضبط تفضيل اللغة وإنشاء معرّف زائر جديد."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"Messages sent through the Contact form":"الرسائل المرسلة عبر نموذج التواصل"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"If you use the Contact form, the name and message you enter are sent to this website and stored in its database so the site administrator can review and respond to your inquiry. Providing an email address is optional. If you provide one, it is stored with the message and is visible only in the authenticated administrator inbox for the purpose of replying to you; it is not displayed on public pages. Messages can be reviewed and deleted by the administrator."
            :"إذا استخدمت نموذج التواصل، يُرسل الاسم والرسالة اللذان تدخلهما إلى الموقع ويُحفظان في قاعدة بياناته حتى يتمكن مسؤول الموقع من مراجعة استفسارك والرد عليه. إدخال البريد الإلكتروني اختياري. وإذا قدمت بريدًا إلكترونيًا، فسيُحفظ مع الرسالة ولا يظهر إلا في صندوق رسائل الإدارة المحمي بتسجيل الدخول، بغرض الرد عليك؛ ولا يُعرض في الصفحات العامة. يمكن لمسؤول الموقع مراجعة الرسائل وحذفها."}
        </p>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Please do not include passwords, payment-card details, or other sensitive personal or financial information in your message. The form is intended for general questions about the website, books, TeeLoom designs, and collaboration."
            :"يرجى عدم تضمين كلمات المرور أو بيانات بطاقات الدفع أو غيرها من المعلومات الشخصية أو المالية الحساسة في رسالتك. النموذج مخصص للاستفسارات العامة حول الموقع والكتب وتصاميم TeeLoom والتعاون."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">{en?"External websites":"المواقع الخارجية"}</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          {en
            ?"Product links may take you to Amazon or another retailer. Those websites operate under their own privacy notices and terms. Any information you provide there is handled by the relevant third party, not by this showcase. Please review the retailer's privacy information before placing an order or submitting details."
            :"قد تنقلك روابط المنتجات إلى Amazon أو إلى متجر خارجي آخر. تعمل هذه المواقع وفق إشعارات الخصوصية والشروط الخاصة بها. يتولى الطرف الخارجي معالجة أي معلومات تقدمها هناك، وليس موقع العرض هذا. يرجى مراجعة معلومات الخصوصية لدى المتجر قبل إتمام طلب أو إدخال بيانات."}
        </p>
      </section>

      <p className="mt-8 leading-8 text-[var(--muted)]">
        {en
          ?"For questions about this Privacy Policy or the website's handling of information, use the Contact page."
          :"للاستفسارات حول سياسة الخصوصية هذه أو طريقة تعامل الموقع مع المعلومات، يرجى استخدام صفحة التواصل."}
      </p>
    </main>
  );
}
