import type { Metadata } from "next";
import "./globals.css";
import { getLocale } from "@/lib/locale";
import { SiteChrome } from "@/components/site-chrome";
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
 return <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"}><body>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData).replace(/</g, "\\u003c") }} />
  <VisitorTracker />
  <SiteChrome>{children}</SiteChrome>
 </body></html>
}
