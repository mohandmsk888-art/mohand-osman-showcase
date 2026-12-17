"use client";

import { useState } from "react";
import { AMAZON_PRODUCT_CATEGORIES } from "@/lib/amazon-product-categories";

export function AmazonProductCategoryFields({
  initialCategory,
  initialSubcategory,
  locale,
}: {
  initialCategory: string;
  initialSubcategory: string;
  locale: "ar" | "en";
}) {
  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const selected = AMAZON_PRODUCT_CATEGORIES.find(item => item.value === category);
  const isEnglish = locale === "en";

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-bold">
        {isEnglish ? "Main category" : "الفئة الرئيسية"}
        <select
          name="category"
          required
          value={category}
          onChange={event => {
            setCategory(event.target.value);
            setSubcategory("");
          }}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white p-3"
        >
          <option value="">{isEnglish ? "Choose a category" : "اختر الفئة الرئيسية"}</option>
          {category && !selected ? (
            <option value={category}>{isEnglish ? "Legacy category — select a new one" : "تصنيف قديم — اختر تصنيفًا معتمدًا"}</option>
          ) : null}
          {AMAZON_PRODUCT_CATEGORIES.map(item => (
            <option key={item.value} value={item.value}>{isEnglish ? item.en : item.ar}</option>
          ))}
        </select>
      </label>

      <label className="text-sm font-bold">
        {isEnglish ? "Subcategory" : "القسم الفرعي"}
        <select
          name="subcategory"
          required
          value={subcategory}
          onChange={event => setSubcategory(event.target.value)}
          disabled={!selected}
          className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white p-3 disabled:opacity-60"
        >
          <option value="">{isEnglish ? "Choose a subcategory" : "اختر القسم الفرعي"}</option>
          {subcategory && selected && !selected.subcategories.some(item => item.value === subcategory) ? (
            <option value={subcategory}>{isEnglish ? "Legacy subcategory — select a new one" : "قسم فرعي قديم — اختر قسمًا معتمدًا"}</option>
          ) : null}
          {selected?.subcategories.map(item => (
            <option key={item.value} value={item.value}>{isEnglish ? item.en : item.ar}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
