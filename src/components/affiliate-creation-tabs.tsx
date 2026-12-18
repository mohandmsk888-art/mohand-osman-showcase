"use client";

import { useState, type ReactNode } from "react";

export function AffiliateCreationTabs({
  booksContent,
  productsContent,
  savedContent,
  locale,
}: {
  booksContent: ReactNode;
  productsContent: ReactNode;
  savedContent: ReactNode;
  locale: string;
}) {
  const en = locale === "en";
  const [active, setActive] = useState<"books" | "products" | "saved">("books");
  const tabs = [
    { id: "books" as const, label: en ? "Add an affiliate book" : "إضافة كتاب عمولة", content: booksContent },
    { id: "products" as const, label: en ? "Add an Amazon product" : "إضافة منتج أمازون", content: productsContent },
    { id: "saved" as const, label: en ? "Saved affiliate items" : "العناصر المحفوظة", content: savedContent },
  ];
  const selected = tabs.find((tab) => tab.id === active)!;

  return (
    <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="mb-5 flex flex-wrap gap-2 border-b border-[var(--line)] pb-4" role="tablist" aria-label={en ? "Add affiliate item" : "إضافة عنصر عمولة"}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`affiliate-create-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`affiliate-create-panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={active === tab.id
              ? "rounded-xl border-2 border-[var(--foreground)] bg-[var(--surface)] px-4 py-3 text-sm font-extrabold text-[var(--foreground)] shadow-md ring-2 ring-[var(--foreground)]/10"
              : "rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 px-4 py-3 text-sm font-semibold text-[var(--muted)] transition-colors hover:border-[var(--foreground)]/50 hover:bg-[var(--surface)] hover:text-[var(--foreground)]"}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div id={`affiliate-create-panel-${selected.id}`} role="tabpanel" aria-labelledby={`affiliate-create-tab-${selected.id}`}>
        {selected.content}
      </div>
    </section>
  );
}
