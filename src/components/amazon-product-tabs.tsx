"use client";

import { useState, type ReactNode } from "react";

type CategoryTab = {
  value: string;
  label: string;
  content: ReactNode;
};

export function AmazonProductTabs({
  categories,
  initialCategory,
  basePath,
  allLabel,
  children,
  disclosure,
}: {
  categories: CategoryTab[];
  initialCategory: string;
  basePath: string;
  allLabel: string;
  children: ReactNode;
  disclosure: ReactNode;
}) {
  const [active, setActive] = useState(initialCategory);
  // Mount each category only when first visited, then keep it mounted.
  // Returning to a visited category only toggles the hidden attribute.
  const [visited, setVisited] = useState<Set<string>>(
    () => new Set(initialCategory ? [initialCategory] : []),
  );
  const [allVisited, setAllVisited] = useState(!initialCategory);

  const activeTabClass = "!bg-[var(--ink)] !text-white border border-[var(--ink)]";
  const inactiveTabClass = "bg-transparent !text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--surface)]";

  function selectCategory(value: string) {
    setActive(value);

    if (value) {
      setVisited((current) => {
        if (current.has(value)) return current;
        const next = new Set(current);
        next.add(value);
        return next;
      });
    } else {
      setAllVisited(true);
    }

    const nextUrl = value
      ? `${basePath}?category=${encodeURIComponent(value)}`
      : basePath;
    // Update the address bar without triggering a server request or page scroll.
    window.history.replaceState(null, "", nextUrl);
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Amazon product categories">
        <button type="button" aria-pressed={!active} onClick={() => selectCategory("")} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${!active ? activeTabClass : inactiveTabClass}`}>
          {allLabel}
        </button>
        {categories.map((category) => (
          <button key={category.value} type="button" aria-pressed={active === category.value} onClick={() => selectCategory(category.value)} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${active === category.value ? activeTabClass : inactiveTabClass}`}>
            {category.label}
          </button>
        ))}
      </div>

      {allVisited && (
        <div hidden={Boolean(active)}>
          {children}
        </div>
      )}

      {categories.map((category) =>
        visited.has(category.value) ? (
          <div key={category.value} hidden={active !== category.value}>
            {category.content}
          </div>
        ) : null,
      )}

      {disclosure}
    </>
  );
}
