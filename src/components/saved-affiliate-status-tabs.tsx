"use client";

import { useState, type ReactNode } from "react";

export function SavedAffiliateStatusTabs({
  publishedCount,
  draftCount,
  publishedContent,
  draftContent,
  locale,
}: {
  publishedCount: number;
  draftCount: number;
  publishedContent: ReactNode;
  draftContent: ReactNode;
  locale: string;
}) {
  const [active, setActive] = useState<"published" | "draft">("published");
  const en = locale === "en";
  const tabs = [
    { id: "published" as const, label: en ? "Published" : "المنشورة", count: publishedCount },
    { id: "draft" as const, label: en ? "Unpublished" : "غير المنشورة", count: draftCount },
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div
        className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-3"
        role="tablist"
        aria-label={en ? "Publication status" : "حالة النشر"}
      >
        {tabs.map((tab) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              id={`affiliate-status-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`affiliate-status-panel-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={
                selected
                  ? "inline-flex items-center gap-2 rounded-lg border-2 border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-extrabold text-white shadow-md ring-2 ring-slate-900/15"
                  : "inline-flex items-center gap-2 rounded-lg border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition-colors hover:border-slate-500 hover:bg-slate-100"
              }
            >
              <span>{tab.label}</span>
              <span className={selected ? "rounded-md bg-white/15 px-2 py-0.5 text-xs text-white" : "rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"}>
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>
      <div
        id={`affiliate-status-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`affiliate-status-tab-${active}`}
        className="min-h-16"
      >
        {active === "published" ? publishedContent : draftContent}
      </div>
    </section>
  );
}
