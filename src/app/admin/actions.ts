"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createAdminSession, clearAdminSession, isAdminAuthenticated } from "@/lib/admin-auth";
import { createDraftProduct, setProductStatus, updateProductDetails, verifiedAmazonUrl, deleteProduct } from "@/lib/products";
import { revalidatePath } from "next/cache";
import { normalizeTshirtColors } from "@/lib/tshirt-colors";
import { normalizeTshirtAudience, getAdminProduct, listPublishedProductsForSeo, listAllBooksForSeo, saveProductSeo } from "@/lib/products";
import { generateProductSeo } from "@/lib/seo-generator";
import { autoClassifyOwnBookBySlug } from "@/lib/automatic-book-classifier";
import { getAdminPasswordState, saveAdminPasswordHash } from "@/lib/admin-password";

async function generateAndSaveProductSeo(slug: string) {
  const product = await getAdminProduct(slug);
  if (!product) throw new Error("Product not found");
  const seo = await generateProductSeo({
    slug: product.slug,
    title: product.title,
    title_en: product.title_en,
    description: product.short_description,
    description_en: product.short_description_en,
    category: product.category,
    product_type: product.product_type,
    brand_slug: product.brand_slug,
    keywords: product.keywords,
  });
  await saveProductSeo(slug, seo);
}


export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  let passwordHash = "";
  try { passwordHash = (await getAdminPasswordState()).hash; } catch { redirect("/admin/login?error=1"); }
  if (!expectedEmail || !passwordHash || !email || !password || email !== expectedEmail) {
    redirect("/admin/login?error=1");
  }
  const valid = await bcrypt.compare(password, passwordHash);
  if (!valid) redirect("/admin/login?error=1");
  await createAdminSession(email);
  redirect("/admin");
}

export async function changeAdminPasswordAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const currentPassword = String(formData.get("current_password") || "");
  const newPassword = String(formData.get("new_password") || "");
  const confirmPassword = String(formData.get("confirm_password") || "");
  if (newPassword.length < 12) redirect("/admin?passwordError=weak");
  if (newPassword !== confirmPassword) redirect("/admin?passwordError=mismatch");
  let currentHash = "";
  try { currentHash = (await getAdminPasswordState()).hash; } catch { redirect("/admin?passwordError=unavailable"); }
  if (!currentHash || !(await bcrypt.compare(currentPassword, currentHash))) redirect("/admin?passwordError=current");
  try {
    const nextHash = await bcrypt.hash(newPassword, 12);
    await saveAdminPasswordHash(nextHash);
  } catch {
    redirect("/admin?passwordError=unavailable");
  }
  await clearAdminSession();
  redirect("/admin/login?passwordChanged=1");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function changeProductStatusAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const slug = String(formData.get("slug") || "");
  const status = String(formData.get("status") || "");
  const tab = String(formData.get("tab") || "my-books");
  const returnTab = ["my-books","tee-designs"].includes(tab) ? tab : "my-books";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || (status !== "draft" && status !== "published")) redirect("/admin?tab="+returnTab+"&error=status");
  try {
    await setProductStatus(slug, status);
  } catch {
    redirect("/admin?tab="+returnTab+"&error=publish");
  }
  revalidatePath("/admin");
  revalidatePath("/tshirts");
  revalidatePath("/books");
  redirect("/admin?tab="+returnTab+"&updated=1");
}


export async function updateProductAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  const tabValue = String(formData.get("tab") || "my-books");
  const returnTab = ["my-books","tee-designs"].includes(tabValue) ? tabValue : "my-books";
  const titleInput = String(formData.get("title") || "").trim();
  const titleEn = String(formData.get("title_en") || "").trim();
  const title = titleInput || titleEn;
  const description = String(formData.get("description") || "").trim();
  const descriptionEn = String(formData.get("description_en") || "").trim();
  const amazonUrlRaw = String(formData.get("amazon_url") || "").trim();
  const amazonUrl = verifiedAmazonUrl(amazonUrlRaw);
  const images = String(formData.get("image_urls") || "").split("\n").map(x => x.trim()).filter(Boolean);
  const shirtColors = normalizeTshirtColors(formData.getAll("shirt_colors"));
  const shirtAudience = normalizeTshirtAudience(formData.get("shirt_audience"));
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || (!titleInput && !titleEn) || title.length > 180 || titleEn.length > 180 || description.length > 5000 || descriptionEn.length > 5000 || (amazonUrlRaw && !amazonUrl) || images.some(x => !/^https:\/\//i.test(x))) {
    redirect("/admin?tab="+returnTab+"&error=validation");
  }
  try {
    await updateProductDetails({ slug, title, titleEn, description, descriptionEn, amazonUrl, images, shirtColors, shirtAudience });
  } catch (error) {
    const dbError = error as { code?: string; message?: string };
    console.error("Admin product update failed", { slug, code: dbError?.code, message: dbError?.message });
    redirect("/admin?tab="+returnTab+"&error=update");
  }
  let seoWarning = false;
  try { await generateAndSaveProductSeo(slug); } catch { seoWarning = true; }
  let categoryWarning = false;
  try { const product = await getAdminProduct(slug); if (product?.product_type === "book") categoryWarning = (await autoClassifyOwnBookBySlug(slug)).assigned === 0; }
  catch (error) { categoryWarning = true; console.error("Automatic book classification failed", { slug, error }); }
  revalidatePath("/admin");
  revalidatePath("/tshirts");
  revalidatePath("/books");
  revalidatePath(`/tshirts/${slug}`);
  revalidatePath(`/books/${slug}`);
  redirect("/admin?tab="+returnTab+"&updated=1"+(seoWarning?"&seoWarning=1":"")+(categoryWarning?"&categoryWarning=1":""));
}

export async function createProductAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const titleInput = String(formData.get("title") || "").trim();
  const titleEn = String(formData.get("title_en") || "").trim();
  const title = titleInput || titleEn;
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  const brandValue = String(formData.get("brand") || "");
  if (brandValue !== "teeloom" && brandValue !== "mohand-osman") redirect("/admin?error=validation");
  const brand = brandValue;
  const productType = brand === "teeloom" ? "tshirt" : "book";
  const description = String(formData.get("description") || "").trim();
  const descriptionEn = String(formData.get("description_en") || "").trim();
  const amazonUrlRaw = String(formData.get("amazon_url") || "").trim();
  const amazonUrl = verifiedAmazonUrl(amazonUrlRaw);
  const images = String(formData.get("image_urls") || "").split("\n").map(x => x.trim()).filter(Boolean);
  const shirtColors = normalizeTshirtColors(formData.getAll("shirt_colors"));
  const shirtAudience = normalizeTshirtAudience(formData.get("shirt_audience"));
  if (!title) redirect("/admin?error=title");
  if (title.length > 180 || titleEn.length > 180) redirect("/admin?error=title_length");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect("/admin?error=slug");
  if (description.length > 5000 || descriptionEn.length > 5000) redirect("/admin?error=description");
  if (amazonUrlRaw && !amazonUrl) redirect("/admin?error=amazon_url");
  if (images.some(x => !/^https:\/\//i.test(x))) redirect("/admin?error=image_url");
  try {
    await createDraftProduct({ title, titleEn, slug, brand, productType, description, descriptionEn, amazonUrl, images, shirtColors, shirtAudience });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    redirect(code === "23505" ? "/admin?error=duplicate" : "/admin?error=save");
  }
  let seoWarning = false;
  try { await generateAndSaveProductSeo(slug); } catch { seoWarning = true; }
  let categoryWarning = false;
  if (productType === "book") { try { categoryWarning = (await autoClassifyOwnBookBySlug(slug)).assigned === 0; } catch (error) { categoryWarning = true; console.error("Automatic book classification failed", { slug, error }); } }
  revalidatePath("/admin");
  revalidatePath("/tshirts");
  revalidatePath("/books");
  redirect("/admin?created=1"+(seoWarning?"&seoWarning=1":"")+(categoryWarning?"&categoryWarning=1":""));
}


export async function deleteProductAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect("/admin?error=delete");
  try {
    await deleteProduct(slug);
  } catch {
    redirect("/admin?error=delete");
  }
  revalidatePath("/admin");
  revalidatePath("/tshirts");
  revalidatePath("/books");
  redirect("/admin?deleted=1");
}

export async function generateProductSeoAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect("/admin?seoError=invalid");
  const product = await getAdminProduct(slug);
  if (!product) redirect("/admin?seoError=notfound");
  try {
    const seo = await generateProductSeo({
      slug: product.slug,
      title: product.title,
      title_en: product.title_en,
      description: product.short_description,
      description_en: product.short_description_en,
      category: product.category,
      product_type: product.product_type,
      brand_slug: product.brand_slug,
      keywords: product.keywords,
    });
    await saveProductSeo(slug, seo);
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر إنشاء بيانات SEO.";
    redirect("/admin?seoError=" + encodeURIComponent(message.slice(0, 220)));
  }
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/tshirts");
  revalidatePath("/books/" + slug);
  revalidatePath("/tshirts/" + slug);
  redirect("/admin?seo=done&slug=" + slug);
}

export async function generateSeoForPublishedProductsAction() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const products = await listPublishedProductsForSeo();
  const pending = products.filter(product => !product.seo_metadata?.generatedAt);
  let completed = 0;
  let failedSlug = "";
  let failure = "";
  for (const product of pending) {
    try {
      const seo = await generateProductSeo({
        slug: product.slug,
        title: product.title,
        title_en: product.title_en,
        description: product.description,
        description_en: product.description_en,
        category: product.category,
        product_type: product.product_type,
        brand_slug: product.brand_slug,
        keywords: product.keywords,
      });
      await saveProductSeo(product.slug, seo, true);
      completed += 1;
    } catch (error) {
      failedSlug = product.slug;
      failure = error instanceof Error ? error.message : "تعذر إنشاء بيانات SEO.";
      break;
    }
  }
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/tshirts");
  for (const product of products) {
    revalidatePath("/books/" + product.slug);
    revalidatePath("/tshirts/" + product.slug);
  }
  if (failure) redirect("/admin?seoBatchError=" + encodeURIComponent(failure.slice(0, 180)) + "&completed=" + completed + "&failed=" + failedSlug);
  redirect("/admin?seoBatchDone=" + completed);
}


export async function regenerateSeoForAllBooksAction() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const books = await listAllBooksForSeo();
  const results = await Promise.all(books.map(async book => {
    try {
      const seo = await generateProductSeo({
        slug: book.slug,
        title: book.title,
        title_en: book.title_en,
        description: book.description,
        description_en: book.description_en,
        category: book.category,
        product_type: "book",
        brand_slug: book.brand_slug,
        keywords: [],
      });
      await saveProductSeo(book.slug, seo);
      return { slug: book.slug, ok: true };
    } catch {
      return { slug: book.slug, ok: false };
    }
  }));
  const completed = results.filter(result => result.ok).length;
  const failedSlugs = results.filter(result => !result.ok).map(result => result.slug).slice(0, 5);
  revalidatePath("/admin");
  revalidatePath("/books");
  for (const book of books) revalidatePath("/books/" + book.slug);
  redirect("/admin?booksSeoDone=" + completed + "&booksSeoFailed=" + failedSlugs.length + "&booksSeoFailedSlugs=" + encodeURIComponent(failedSlugs.join(",")));
}
