import Link from "next/link";

type AffiliateTab = {
  id: string;
  label: string;
  count: number;
  href: string;
};

export function SavedAffiliateItemsTabs({
  tabs,
  title,
  total,
  activeTab,
}: {
  tabs: AffiliateTab[];
  title: string;
  total: number;
  activeTab: string;
}) {
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-black">{title} ({total})</h2>
      <nav className="sticky top-2 z-20 mt-5 flex flex-wrap gap-2 border-b border-[var(--line)] bg-white/95 py-3 backdrop-blur" aria-label={title}>
        {tabs.map((tab) => {
          const selected = active?.id === tab.id;
          return (
            <Link
              key={tab.id}
              id={`affiliate-tab-${tab.id}`}
              href={tab.href}
              prefetch={false}
              scroll={false}
              aria-current={selected ? "page" : undefined}
              className={selected
                ? "rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-bold text-white"
                : "rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--foreground)]"}
            >
              {tab.label} <span className="ms-1 opacity-75">({tab.count})</span>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
