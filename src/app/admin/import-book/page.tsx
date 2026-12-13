import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { AmazonBookImportForm } from "@/components/amazon-book-import-form";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  return { title: en ? "Import an Amazon image" : "استيراد صورة من أمازون" };
}

export default async function AmazonBookImportPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale = await getLocale();
  const en = locale === "en";
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="kicker">AMAZON / IMAGE IMPORT</p><h1 className="title mt-3">{en ? "Import an Amazon product image" : "استيراد صورة الكتاب أو المنتج من أمازون"}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{en ? "Paste your Associates link. We will retrieve only the product image and save an empty draft in the selected category." : "أدخل رابط العمولة. سنجلب صورة المنتج فقط ونحفظ مسودة فارغة في القسم الذي تختاره."}</p></div>
      <Link href="/admin" className="btn btn-outline">{en ? "Back to admin" : "العودة إلى لوحة الإدارة"}</Link>
    </div>
    <AmazonBookImportForm locale={locale} />
  </main>;
}
