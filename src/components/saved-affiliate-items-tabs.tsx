"use client";

import { useState, type ReactNode } from "react";

type AffiliateTab = {
  id: string;
  label: string;
  count: number;
  content: ReactNode;
};

export function SavedAffiliateItemsTabs({ tabs, title, total }: { tabs: AffiliateTab[]; title: string; total: number }) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "books");
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-black">{title} ({total})</h2>
      <div className="mt-5 flex flex-wrap gap-2 border-b border-[var(--line)] pb-3" role="tablist" aria-label={title}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`affiliate-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`affiliate-panel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id
              ? "rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-bold text-white"
              : "rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--foreground)]"}
          >
            {tab.label} <span className="ms-1 opacity-75">({tab.count})</span>
          </button>
        ))}
      </div>
      {active ? (
        <div id={`affiliate-panel-${active.id}`} role="tabpanel" aria-labelledby={`affiliate-tab-${active.id}`} className="mt-5">
          {active.content}
        </div>
      ) : null}
    </section>
  );
}
