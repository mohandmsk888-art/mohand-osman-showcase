import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { AmazonBookImportForm } from "@/components/amazon-book-import-form";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function generateMetadata() {
  const en = (await getLocale()) === "en";
  return { title: en ? "Import an Amazon book" : "استيراد كتاب من أمازون" };
}

export default async function AmazonBookImportPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale = await getLocale();
  const en = locale === "en";
  return <main className="container section">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="kicker">EXPERIMENTAL / AMAZON BOOK IMPORT</p><h1 className="title mt-3">{en ? "Import a book from Amazon" : "استيراد كتاب من أمازون"}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{en ? "Paste a product link to extract available facts and generate an English description and SEO. Review everything before saving." : "الصق رابط المنتج لاستخراج البيانات المتاحة وإنشاء وصف إنجليزي وبيانات SEO. راجع كل شيء قبل الحفظ."}</p></div>
      <Link href="/admin" className="btn btn-outline">{en ? "Back to admin" : "العودة إلى لوحة الإدارة"}</Link>
    </div>
    <AmazonBookImportForm locale={locale} />
  </main>;
}
