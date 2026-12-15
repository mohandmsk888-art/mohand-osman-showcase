import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getLocale } from "@/lib/locale";
import { LanguageSwitcher } from "@/components/language-switcher";
import { VisitorTracker } from "@/components/visitor-tracker";
import { LiveVisitorCounter } from "@/components/live-visitor-counter";

export async function generateMetadata(): Promise<Metadata> {
 const en = (await getLocale()) === "en";
 return {
  title: { default: en ? "Mohand Osman | A world of designs and words" : "Mohand Osman | عالم من التصاميم والكلمات", template: "%s | Mohand Osman" },
  description: en ? "Discover TeeLoom designs and Mohand Osman books." : "اكتشف تصاميم TeeLoom وكتب Mohand Osman.",
  metadataBase: new URL("https://mohand-osman-showcase.vercel.app"),
  verification: {
   google: "XDrkEI4jC8RL491Ddpgg0GHsDhhYfqOAJ0tN56tEHcs"
  },
  openGraph: { type: "website", locale: en ? "en_US" : "ar_AR", title: "Mohand Osman", description: en ? "A world of designs and words" : "عالم من التصاميم والكلمات" },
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
    <div className="flex shrink-0 items-center gap-3"><Link href="/" className="shrink-0 text-lg font-black tracking-tight">MOHAND <span className="text-[var(--orange)]">OSMAN</span></Link><LiveVisitorCounter locale={locale} compact /></div>
    <nav aria-label={en ? "Main navigation" : "التنقل الرئيسي"} className="hidden items-center gap-7 md:flex">
     <Link className="nav-link" href="/">{en ? "Home" : "الرئيسية"}</Link><Link className="nav-link" href="/tshirts">TeeLoom</Link><Link className="nav-link" href="/books">{en ? "Books" : "الكتب"}</Link><Link className="nav-link" href="/about">{en ? "About" : "عنّي"}</Link><Link className="nav-link" href="/contact">{en ? "Contact" : "تواصل"}</Link>
    </nav>
    <div className="flex shrink-0 items-center gap-2"><LanguageSwitcher locale={locale}/><Link href="/newsletter" className="btn btn-dark !px-3 !py-2.5">{en ? "Newsletter" : "النشرة البريدية"}</Link></div>
   </div>
   <nav aria-label={en ? "Mobile navigation" : "التنقل عبر الهاتف"} className="container flex flex-wrap justify-center gap-x-5 gap-y-3 pb-4 text-xs md:hidden"><Link className="nav-link" href="/">{en?"Home":"الرئيسية"}</Link><Link className="nav-link" href="/tshirts">TeeLoom</Link><Link className="nav-link" href="/books">{en?"Books":"الكتب"}</Link><Link className="nav-link" href="/about">{en?"About":"عنّي"}</Link><Link className="nav-link" href="/contact">{en?"Contact":"تواصل"}</Link></nav>
  </header>
  {children}
  <footer className="mt-12 border-t border-[var(--line)] bg-white">
   <div className="container grid gap-8 py-10 md:grid-cols-3">
    <div><div className="font-black">MOHAND OSMAN</div><p className="mt-2 text-sm leading-7 text-[var(--muted)]">{en ? "Two independent brands, one creative journey." : "علامتان مستقلتان، تجمعهما رحلة الإبداع."}</p></div>
    <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm"><Link href="/tshirts">TeeLoom</Link><Link href="/books">{en ? "Books" : "الكتب"}</Link><Link href="/amazon-books">Amazon Books</Link><Link href="/amazon-products">Amazon Products</Link><Link href="/about">{en ? "About" : "عنّي"}</Link><Link href="/contact">{en ? "Contact" : "تواصل"}</Link></div>
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]"><Link href="/legal/privacy">{en ? "Privacy" : "الخصوصية"}</Link><Link href="/legal/terms">{en ? "Terms" : "الشروط"}</Link><Link href="/legal/amazon-disclaimer">{en ? "Amazon Disclaimer" : "إخلاء مسؤولية أمازون"}</Link></div>
   </div>
   <div className="container flex flex-col items-start justify-between gap-4 border-t border-[var(--line)] py-5 sm:flex-row sm:items-center">\n    <p className="text-xs text-[var(--muted)]">{en ? "Both brands are owned and operated by Mohand Osman. This independent website is not affiliated with or endorsed by Amazon." : "العلامتان مملوكتان وإدارتهما بواسطة Mohand Osman. الموقع مستقل ولا يتبع أمازون أو يمثله."}</p>\n    <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end"><LiveVisitorCounter locale={locale} /><Link href="/newsletter" className="text-sm font-bold text-[var(--orange)] hover:underline">{en ? "Join the newsletter" : "الاشتراك في القائمة البريدية"}</Link></div>\n   </div>
  </footer>
 </body></html>
}