"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseAmazonEarningsCsv, saveEarningsImport, type EarningsSource } from "@/lib/amazon-earnings";

export async function importAmazonEarningsAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const source=String(formData.get("source")||"") as EarningsSource;
  const allowed: EarningsSource[]=["kdp","associates_books","associates_products"];
  if(!allowed.includes(source)) redirect("/admin/earnings?error=source");
  const currency=String(formData.get("currency")||"USD").trim().toUpperCase();
  if(!/^[A-Z]{3}$/.test(currency)) redirect("/admin/earnings?error=currency");
  const file=formData.get("report");
  if(!(file instanceof File) || file.size===0) redirect("/admin/earnings?error=file");
  if(file.size>5_000_000) redirect("/admin/earnings?error=size");
  try {
    const csv=await file.text();
    const parsed=parseAmazonEarningsCsv(csv,currency);
    const inserted=await saveEarningsImport({source,currency:parsed.currency,earned:parsed.earned,paid:parsed.paid,pending:parsed.pending,reportLabel:parsed.reportLabel,fileName:file.name,contentHash:parsed.contentHash});
    revalidatePath("/admin/earnings");
    redirect(inserted?"/admin/earnings?imported=1":"/admin/earnings?duplicate=1");
  } catch(error) {
    if(error instanceof Error && error.message==="NEXT_REDIRECT") throw error;
    const code=error instanceof Error?error.message:"import";
    redirect("/admin/earnings?error="+encodeURIComponent(code));
  }
}
