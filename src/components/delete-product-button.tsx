"use client";

import { deleteProductAction } from "@/app/admin/actions";

export function DeleteProductButton({ slug, locale }: { slug: string; locale: string }) {
  const en = locale === "en";
  return (
    <form action={deleteProductAction} onSubmit={(event) => {
      if (!window.confirm(en ? "Permanently delete this product? This cannot be undone." : "هل تريد حذف هذا المنتج نهائياً؟ لا يمكن التراجع عن الحذف.")) event.preventDefault();
    }}>
      <input type="hidden" name="slug" value={slug} />
      <button className="text-xs font-bold text-red-700 underline" type="submit">{en ? "Delete" : "حذف المنتج"}</button>
    </form>
  );
}
