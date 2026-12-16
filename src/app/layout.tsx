import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getLocale, localizedPath } from "@/lib/locale";
import { LanguageSwitcher } from "@/components/language-switcher";
import { VisitorTracker } from "@/components/visitor-tracker";

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const en = locale === "en";
 const title = en ? "Mohand Osman | A world of designs and words" : "Mohand Osman | عالم من التصاميم والكلمات";
 const description = en
  ? "Explore original TeeLoom T-shirt designs and discover books by Mohand Osman, bringing creative style and ideas together in one place."
  : "اكتشف تصاميم TeeLoom الأصلية والكتب التي يقدمها Mohand Osman، في مساحة تجمع بين الأسلوب الإبداعي والأفكار.";
 return {
  title: { default: title, template: "%s | Mohand Osman" },
  description,
  metadataBase: new URL("https://mohand-osman-showcase.vercel.app"),
  verification: {
   google: "XDrkEI4jC8RL491Ddpgg0GHsDhhYfqOAJ0tN56tEHcs"
  },
  openGraph: { type: "website", locale: en ? "en_US" : "ar_EG", title: "Mohand Osman", description },
  robots: { index: true, follow: true }
 };
}

const siteStructuredData = [
 {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://mohand-osman-showcase.vercel.app/#organization",
  name: "Mohand Osman",
  url: "https://mohand-osman-showcase.vercel.app/",
  description: "Independent creative brands featuring TeeLoom designs and books by Mohand Osman."
 },
 {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://mohand-osman-showcase.vercel.app/#website",
  name: "Mohand Osman",
  url: "https://mohand-osman-showcase.vercel.app/",
  publisher: { "@id": "https://mohand-osman-showcase.vercel.app/#organization" },
  inLanguage: ["en", "ar"]
 }
];

export default async function RootLayout({children}:{children:React.ReactNode}) {
 const locale = await getLocale();
 const en = locale === "en";
 return <html lang={locale} dir={en ? "ltr" : "rtl"}><body>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData).replace(/</g, "\\u003c") }} />
  <VisitorTracker />
  <header className="border-b border-[var(--line)] bg-white/80 backdrop-blur">
   <div className="container flex min-h-[76px] flex-wrap items-center justify-between gap-4 md:flex-nowrap">
    <div className="flex shrink-0 items-center gap-3"><Link href={localizedPath("/", locale)} className="shrink-0 text-lg font-black tracking-tight">MOHAND <span className="text-[var(--orange)]">OSMAN</span></Link></div>
    <nav aria-label={en ? "Main navigation" : "التنقل الرئيسي"} className="hidden items-center gap-7 md:flex">
     <Link className="nav-link" href={localizedPath("/", locale)}>{en ? "Home" : "الرئيسية"}</Link><Link className="nav-link" href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link className="nav-link" href={localizedPath("/books", locale)}>{en ? "Books" : "الكتب"}</Link><Link className="nav-link" href={localizedPath("/about", locale)}>{en ? "About" : "عنّي"}</Link><Link className="nav-link" href={localizedPath("/contact", locale)}>{en ? "Contact" : "تواصل"}</Link>
    </nav>
    <div className="flex shrink-0 items-center gap-2"><LanguageSwitcher locale={locale}/><Link href={localizedPath("/newsletter", locale)} className="btn btn-dark !px-3 !py-2.5">{en ? "Newsletter" : "النشرة البريدية"}</Link></div>
   </div>
   <nav aria-label={en ? "Mobile navigation" : "التنقل عبر الهاتف"} className="container flex flex-wrap justify-center gap-x-5 gap-y-3 pb-4 text-xs md:hidden"><Link className="nav-link" href={localizedPath("/", locale)}>{en?"Home":"الرئيسية"}</Link><Link className="nav-link" href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link className="nav-link" href={localizedPath("/books", locale)}>{en?"Books":"الكتب"}</Link><Link className="nav-link" href={localizedPath("/about", locale)}>{en?"About":"عنّي"}</Link><Link className="nav-link" href={localizedPath("/contact", locale)}>{en?"Contact":"تواصل"}</Link></nav>
  </header>
  {children}
  <footer className="mt-12 border-t border-[var(--line)] bg-white">
   <div className="container grid gap-8 py-10 md:grid-cols-3">
    <div><div className="font-black">MOHAND OSMAN</div><p className="mt-2 text-sm leading-7 text-[var(--muted)]">{en ? "Two independent brands, one creative journey." : "علامتان مستقلتان، تجمعهما رحلة الإبداع."}</p></div>
    <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm"><Link href={localizedPath("/tshirts", locale)}>TeeLoom</Link><Link href={localizedPath("/books", locale)}>{en ? "Books" : "الكتب"}</Link><Link href={localizedPath("/amazon-books", locale)}>Amazon Books</Link><Link href={localizedPath("/amazon-products", locale)}>Amazon Products</Link><Link href={localizedPath("/about", locale)}>{en ? "About" : "عنّي"}</Link><Link href={localizedPath("/contact", locale)}>{en ? "Contact" : "تواصل"}</Link></div>
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]"><Link href={localizedPath("/legal/privacy", locale)}>{en ? "Privacy" : "الخصوصية"}</Link><Link href={localizedPath("/legal/terms", locale)}>{en ? "Terms" : "الشروط"}</Link><Link href={localizedPath("/legal/amazon-disclaimer", locale)}>{en ? "Amazon Disclaimer" : "إخلاء مسؤولية أمازون"}</Link></div>
   </div>
   <div className="container border-t border-[var(--line)] py-5">
    <p className="text-xs text-[var(--muted)]">{en ? "Both brands are owned and operated by Mohand Osman. This independent website is not affiliated with or endorsed by Amazon." : "العلامتان مملوكتان وإدارتهما بواسطة Mohand Osman. الموقع مستقل ولا يتبع أمازون أو يمثله."}</p>
   </div>
  </footer>
 </body></html>
}