"use client";

import { useState, type ReactNode } from "react";

export function ProductBrandSelector({ locale = "ar", children }: { locale?: "ar" | "en"; children: ReactNode }) {
  const en = locale === "en";
  const [brand, setBrand] = useState("teeloom");

  return (
    <>
      <label className="block text-sm font-bold">
        {en ? "Brand" : "العلامة"}
        <select name="brand" required value={brand} onChange={(event) => setBrand(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--line)] p-3">
          <option value="teeloom">TeeLoom – تيشيرت</option>
          <option value="mohand-osman">Mohand Osman – كتاب</option>
        </select>
      </label>
      {brand === "teeloom" ? children : null}
    </>
  );
}
