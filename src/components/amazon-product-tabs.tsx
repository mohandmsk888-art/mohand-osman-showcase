"use client";

import { useState, type ReactNode } from "react";

type CategoryTab = {
  value: string;
  label: string;
  heading: string;
  content: ReactNode;
};

export function AmazonProductTabs({
  categories,
  initialCategory,
  basePath,
  allLabel,
  activeLabel,
  inactiveLabel,
  children,
  disclosure,
}: {
  categories: CategoryTab[];
  initialCategory: string;
  basePath: string;
  allLabel: string;
  activeLabel: string;
  inactiveLabel: string;
  children: ReactNode;
  disclosure: ReactNode;
}) {
  const [active, setActive] = useState(initialCategory);
  const activeTabClass = "!bg-[var(--ink)] !text-white border border-[var(--ink)]";
  const inactiveTabClass = "bg-transparent !text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--surface)]";

  function selectCategory(value: string) {
    setActive(value);
    const nextUrl = value
      ? `${basePath}?category=${encodeURIComponent(value)}`
      : basePath;
    // Native History API updates the address bar without triggering a new
    // server request or scrolling the page. Next.js keeps its router state in sync.
    window.history.replaceState(null, "", nextUrl);
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Amazon product categories">
        <button type="button" aria-pressed={!active} onClick={() => selectCategory("")} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${!active ? activeTabClass : inactiveTabClass}`}>
          {allLabel}
        </button>
        {categories.map(category => (
          <button key={category.value} type="button" aria-pressed={active === category.value} onClick={() => selectCategory(category.value)} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${active === category.value ? activeTabClass : inactiveTabClass}`}>
            {category.label}
          </button>
        ))}
      </div>
      {active
        ? categories.filter(category => category.value === active).map(category => <div key={category.value}>{category.content}</div>)
        : children}
      {disclosure}
    </>
  );
}
