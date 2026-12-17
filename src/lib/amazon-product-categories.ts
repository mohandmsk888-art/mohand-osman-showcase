export const AMAZON_PRODUCT_CATEGORIES = [
  { value: "women", ar: "منتجات نسائية", en: "Women’s Products", subcategories: [
    { value: "makeup-beauty", ar: "مكياج ومستحضرات تجميل", en: "Makeup & Beauty" },
    { value: "women-accessories", ar: "إكسسوارات نسائية", en: "Women’s Accessories" },
    { value: "women-misc", ar: "منتجات نسائية متنوعة", en: "Other Women’s Products" },
  ]},
  { value: "kitchen", ar: "المطبخ", en: "Kitchen", subcategories: [
    { value: "kitchen-tools", ar: "أدوات مطبخ", en: "Kitchen Tools" },
    { value: "kitchen-appliances", ar: "أجهزة كهربائية للمطبخ", en: "Kitchen Appliances" },
    { value: "kitchen-essentials", ar: "أساسيات المطبخ", en: "Kitchen Essentials" },
  ]},
  { value: "electronics", ar: "منتجات إلكترونية", en: "Electronics", subcategories: [
    { value: "electronic-devices", ar: "أجهزة إلكترونية", en: "Electronic Devices" },
    { value: "electronic-accessories", ar: "ملحقات وإكسسوارات إلكترونية", en: "Electronic Accessories" },
  ]},
  { value: "miscellaneous", ar: "منتجات متنوعة", en: "Miscellaneous", subcategories: [
    { value: "useful-products", ar: "منتجات عملية ومفيدة", en: "Practical & Useful Finds" },
  ]},
] as const;

export type AmazonProductCategory = typeof AMAZON_PRODUCT_CATEGORIES[number]["value"];
export const AMAZON_PRODUCT_CATEGORY_VALUES = AMAZON_PRODUCT_CATEGORIES.map(category => category.value);
export function isAmazonProductCategory(value: string): value is AmazonProductCategory {
  return AMAZON_PRODUCT_CATEGORY_VALUES.includes(value as AmazonProductCategory);
}
export function isAmazonProductSubcategory(category: string, subcategory: string): boolean {
  const match = AMAZON_PRODUCT_CATEGORIES.find(item => item.value === category);
  return Boolean(match?.subcategories.some(item => item.value === subcategory));
}
export function amazonProductCategoryLabel(value: string, locale: "ar" | "en"): string {
  const match = AMAZON_PRODUCT_CATEGORIES.find(item => item.value === value);
  return match ? (locale === "en" ? match.en : match.ar) : value;
}
export function amazonProductSubcategoryLabel(category: string, subcategory: string, locale: "ar" | "en"): string {
  const match = AMAZON_PRODUCT_CATEGORIES.find(item => item.value === category)?.subcategories.find(item => item.value === subcategory);
  return match ? (locale === "en" ? match.en : match.ar) : subcategory;
}
