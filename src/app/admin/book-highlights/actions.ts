"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { Pool } from "pg";

let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
function value(form: FormData, key: string) { return String(form.get(key) || "").trim(); }

export async function saveBookHighlightAction(form: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id=value(form,"book_id");
  const source=value(form,"source");
  const featured=value(form,"featured")==="true";
  const order=Number(value(form,"featured_order") || 1000);
  if (!id || (source!=="own" && source!=="affiliate") || !Number.isInteger(order) || order<0 || order>10000) {
    redirect("/admin/book-highlights?error=validation");
  }
  if (source==="own") {
    await db().query("UPDATE public.products SET featured=$1,featured_order=$2,updated_at=now() WHERE id=$3 AND product_type='book'",[featured,order,id]);
  } else {
    await db().query("UPDATE public.affiliate_products SET featured=$1,featured_order=$2,updated_at=now() WHERE id=$3 AND section='books'",[featured,order,id]);
  }
  revalidatePath("/");
  revalidatePath("/books");
  revalidatePath("/admin/book-highlights");
  redirect("/admin/book-highlights?saved=1");
}
