"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { generateProductSeo } from "@/lib/seo-generator";
import { saveAffiliateProductSeo } from "@/lib/affiliate";
import { autoClassifyAffiliateBookBySlug } from "@/lib/automatic-book-classifier";
import { createAffiliateProduct, deleteAffiliateProduct, setAffiliateProductStatus, updateAffiliateProduct, type AffiliateSection } from "@/lib/affiliate";
import { isAmazonProductCategory, isAmazonProductSubcategory } from "@/lib/amazon-product-categories";

function formText(data: FormData, key: string) { return String(data.get(key) || "").trim(); }
function readInput(data: FormData) {
  const section = formText(data,"section") as AffiliateSection;
  const imageUrls = formText(data,"image_urls").split("\n").map(x=>x.trim()).filter(Boolean);
  const imageUrl = imageUrls[0] || formText(data,"image_url");
  return {
    id: formText(data,"id"), slug: formText(data,"slug").toLowerCase(), section,
    title: formText(data,"title"), titleEn: formText(data,"title_en"), author: formText(data,"author"),
    description: formText(data,"description"), descriptionEn: formText(data,"description_en"),
    amazonUrl: formText(data,"amazon_url"), affiliateUrl: formText(data,"affiliate_url"), imageUrl,
    seoMetadata: (() => {
      const values = ["seo_ar_title","seo_ar_description","seo_ar_keywords","seo_en_title","seo_en_description","seo_en_keywords"].map(key=>formText(data,key));
      if (!values.some(Boolean)) return null;
      return {
        ar: { title: values[0], description: values[1], keywords: values[2].split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean), imageAlt: formText(data,"seo_ar_alt") },
        en: { title: values[3], description: values[4], keywords: values[5].split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean), imageAlt: formText(data,"seo_en_alt") },
        suggestedSlug: formText(data,"slug"), generatedAt: new Date().toISOString(), model: "manual-edit"
      };
    })(),
    category: formText(data,"category"), subcategory: formText(data,"subcategory"),
    amazonRating: formText(data,"amazon_rating") ? Number(formText(data,"amazon_rating")) : null,
    amazonReviewCount: formText(data,"amazon_review_count") ? Number(formText(data,"amazon_review_count")) : null,
    amazonMonthlyBought: formText(data,"amazon_monthly_bought") ? Number(formText(data,"amazon_monthly_bought")) : null,
    amazonDataCheckedAt: formText(data,"amazon_data_checked_at") || null,
  };
}
function validate(input: ReturnType<typeof readInput>, requireSource = true) {
  if (!["books","products"].includes(input.section)) return false;
  if (input.section === "products" && (!isAmazonProductCategory(input.category) || !isAmazonProductSubcategory(input.category, input.subcategory))) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) return false;
  if (!input.title && !input.titleEn) return false;
  if (input.title.length>180 || input.titleEn.length>180 || input.author.length>180 || input.description.length>5000 || input.descriptionEn.length>5000) return false;
  if (requireSource && (!input.amazonUrl || !/^https:\/\//i.test(input.amazonUrl))) return false;
  if (input.amazonUrl && !/^https:\/\//i.test(input.amazonUrl)) return false;
  if (input.affiliateUrl && !/^https:\/\//i.test(input.affiliateUrl)) return false;
  if (input.imageUrl && !/^https:\/\//i.test(input.imageUrl)) return false;
  if (input.section === "products") {
    if (input.amazonRating !== null && (!Number.isFinite(input.amazonRating) || input.amazonRating < 0 || input.amazonRating > 5)) return false;
    if (input.amazonReviewCount !== null && (!Number.isInteger(input.amazonReviewCount) || input.amazonReviewCount < 0)) return false;
    if (input.amazonMonthlyBought !== null && (!Number.isInteger(input.amazonMonthlyBought) || input.amazonMonthlyBought < 0)) return false;
    if (input.amazonDataCheckedAt && !/^\d{4}-\d{2}-\d{2}$/.test(input.amazonDataCheckedAt)) return false;
  }
  return true;
}
function refresh() {
  revalidatePath("/admin"); revalidatePath("/admin/affiliate"); revalidatePath("/"); revalidatePath("/amazon-books"); revalidatePath("/amazon-products");
}
export async function createAffiliateProductAction(data: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const input=readInput(data);
  if (!validate(input)) redirect("/admin/affiliate?error="+(input.section === "products" && (!isAmazonProductCategory(input.category) || !isAmazonProductSubcategory(input.category,input.subcategory)) ? "invalid_category" : "validation"));
  try { await createAffiliateProduct(input); }
  catch (error) { const code=(error as {code?:string})?.code; redirect(code==="23505"?"/admin/affiliate?error=duplicate":code==="42703"?"/admin/affiliate?error=migration_pending":code==="INVALID_PRODUCT_CATEGORY"?"/admin/affiliate?error=invalid_category":"/admin/affiliate?error=save"); }
  if (input.section === "books") {
    try {
      const seo = await generateProductSeo({ slug: input.slug, title: input.title, title_en: input.titleEn || null, description: input.description, description_en: input.descriptionEn || null, category: input.category, product_type: "book", brand_slug: "amazon-affiliate", keywords: [], author: input.author });
      await saveAffiliateProductSeo(input.slug, seo);
    } catch (error) { console.error("Affiliate book SEO generation failed", { slug: input.slug, error }); }
    let categoryWarning = false;
    try { categoryWarning = (await autoClassifyAffiliateBookBySlug(input.slug)).assigned === 0; } catch (error) { categoryWarning = true; console.error("Affiliate book classification failed", { slug: input.slug, error }); }
    refresh(); redirect("/admin?tab=affiliate-books&created=1"+(categoryWarning?"&categoryWarning=1":""));
  }
  refresh(); redirect("/admin/affiliate?created=1");
}
export async function updateAffiliateProductAction(data: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const input=readInput(data);
  const target = input.section === "books" ? "/admin?tab=affiliate-books" : "/admin/affiliate";
  const separator = target.includes("?") ? "&" : "?";
  if (!input.id || !validate(input, false)) redirect(target + separator + "error=" + (input.section === "products" && (!isAmazonProductCategory(input.category) || !isAmazonProductSubcategory(input.category,input.subcategory)) ? "invalid_category" : "validation"));
  try { await updateAffiliateProduct(input); }
  catch (error) { const code=(error as {code?:string})?.code; redirect(target + separator + (code==="23505"?"error=duplicate":code==="42703"?"error=migration_pending":code==="INVALID_PRODUCT_CATEGORY"?"error=invalid_category":"error=save")); }
  if (input.section === "books") {
    try {
      const seo = await generateProductSeo({ slug: input.slug, title: input.title, title_en: input.titleEn || null, description: input.description, description_en: input.descriptionEn || null, category: input.category, product_type: "book", brand_slug: "amazon-affiliate", keywords: [], author: input.author });
      await saveAffiliateProductSeo(input.slug, seo);
    } catch (error) { console.error("Affiliate book SEO regeneration failed", { slug: input.slug, error }); }
    let categoryWarning = false;
    try { categoryWarning = (await autoClassifyAffiliateBookBySlug(input.slug)).assigned === 0; } catch (error) { categoryWarning = true; console.error("Affiliate book classification failed", { slug: input.slug, error }); }
    refresh(); redirect("/admin?tab=affiliate-books&affiliateUpdated=1"+(categoryWarning?"&categoryWarning=1":""));
  }
  refresh();
  redirect("/admin/affiliate?updated=1");
}
export async function changeAffiliateProductStatusAction(data: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id=formText(data,"id"); const status=formText(data,"status");
  if (!id || (status!=="draft" && status!=="published")) redirect("/admin/affiliate?error=validation");
  try { await setAffiliateProductStatus(id,status); }
  catch (error) { const message=error instanceof Error?error.message:""; const errorCode=(error as {code?:string})?.code==="42703"?"migration_pending":message.includes("INVALID_PRODUCT_CATEGORY")?"invalid_category":message.includes("Complete the product title and image")?"title_image":message.includes("locked")?"locked":message.includes("Configure")?"tag":message.includes("rating")?"rating":message.includes("1,000")?"monthly_bought":message.includes("five published")?"category_limit":"publish"; const returnTo=formText(data,"return_to"); const target=returnTo==="affiliate-books"?"/admin?tab=affiliate-books":returnTo==="affiliate-products"?"/admin?tab=affiliate-products":"/admin/affiliate"; redirect(target+(target.includes("?")?"&":"?")+"error="+errorCode); }
  refresh();
  if (formText(data,"return_to") === "affiliate-books") redirect("/admin?tab=affiliate-books&affiliateUpdated=1");
  if (formText(data,"return_to") === "affiliate-products") redirect("/admin?tab=affiliate-products&affiliateUpdated=1");
  redirect("/admin/affiliate?updated=1");
}

export async function changeAffiliateProductStatusInlineAction(data: FormData): Promise<{ ok: true; status: "draft" | "published" } | { ok: false; errorCode: string }> {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id=formText(data,"id"); const status=formText(data,"status");
  if (!id || (status!=="draft" && status!=="published")) return { ok: false, errorCode: "validation" };
  try { await setAffiliateProductStatus(id,status); }
  catch (error) {
    const message=error instanceof Error?error.message:"";
    const errorCode=(error as {code?:string})?.code==="42703"?"migration_pending":message.includes("INVALID_PRODUCT_CATEGORY")?"invalid_category":message.includes("Complete the product title and image")?"title_image":message.includes("locked")?"locked":message.includes("Configure")?"tag":message.includes("rating")?"rating":message.includes("1,000")?"monthly_bought":message.includes("five published")?"category_limit":"publish";
    return { ok: false, errorCode };
  }
  refresh();
  return { ok: true, status };
}
export async function deleteAffiliateProductAction(data: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const id=formText(data,"id"); if(!id) redirect("/admin/affiliate?error=validation");
  try { await deleteAffiliateProduct(id); } catch { const returnTo=formText(data,"return_to"); const target=returnTo==="affiliate-books"?"/admin?tab=affiliate-books":returnTo==="affiliate-products"?"/admin?tab=affiliate-products":"/admin/affiliate"; redirect(target+(target.includes("?")?"&":"?")+"error=delete"); }
  refresh();
  if (formText(data,"return_to") === "affiliate-books") redirect("/admin?tab=affiliate-books&affiliateDeleted=1");
  if (formText(data,"return_to") === "affiliate-products") redirect("/admin?tab=affiliate-products&affiliateDeleted=1");
  redirect("/admin/affiliate?deleted=1");
}
