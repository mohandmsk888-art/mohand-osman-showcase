"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { replaceProductBookCategories, replaceAffiliateBookCategories } from "@/lib/book-categories";
import { Pool } from "pg";

let pool: Pool | undefined;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
function value(form: FormData, key: string) { return String(form.get(key) || "").trim(); }
function finish(message: string): never {
  revalidatePath("/admin/book-categories");
  revalidatePath("/books");
  revalidatePath("/amazon-books");
  redirect("/admin/book-categories?message=" + message);
}

export async function createBookCategoryAction(form: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const slug = value(form, "slug").toLowerCase();
  const name = value(form, "name_en");
  const parent = value(form, "parent_id") || null;
  const description = value(form, "description_en");
  const sort = Number(value(form, "sort_order") || 0);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !name || name.length > 100 || description.length > 500 || !Number.isInteger(sort)) {
    redirect("/admin/book-categories?error=validation");
  }
  try {
    await db().query(
      "INSERT INTO public.book_categories (slug,name_en,parent_id,description_en,sort_order) VALUES ($1,$2,$3,$4,$5)",
      [slug,name,parent,description || null,sort]
    );
  } catch {
    redirect("/admin/book-categories?error=duplicate");
  }
  finish("created");
}

export async function updateBookCategoryAction(form: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id = value(form, "id");
  const name = value(form, "name_en");
  const description = value(form, "description_en");
  const sort = Number(value(form, "sort_order") || 0);
  const active = value(form, "is_active") === "true";
  const parent = value(form, "parent_id") || null;
  if (!id || !name || name.length > 100 || description.length > 500 || !Number.isInteger(sort)) redirect("/admin/book-categories?error=validation");
  if (parent === id) redirect("/admin/book-categories?error=parent");
  await db().query(
    "UPDATE public.book_categories SET name_en=$1,description_en=$2,parent_id=$3,sort_order=$4,is_active=$5,updated_at=now() WHERE id=$6",
    [name,description || null,parent,sort,active,id]
  );
  finish("updated");
}

export async function assignBookCategoriesAction(form: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id = value(form, "book_id");
  const source = value(form, "source");
  const categoryIds = form.getAll("category_ids").map(item => String(item).trim()).filter(Boolean);
  if (!id || (source !== "own" && source !== "affiliate")) redirect("/admin/book-categories?error=validation");
  if (source === "own") await replaceProductBookCategories(id, categoryIds);
  else await replaceAffiliateBookCategories(id, categoryIds);
  finish("assigned");
}
