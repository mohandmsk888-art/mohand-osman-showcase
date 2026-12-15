"use client";

import { useEffect, useState } from "react";

export function LiveVisitorCounter({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [activeVisitors, setActiveVisitors] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const response = await fetch("/api/analytics/visitors", { cache: "no-store" });
        if (!response.ok) {
          if (!cancelled) setActiveVisitors(null);
          return;
        }
        const data = await response.json();
        if (!cancelled) {
          setActiveVisitors(
            Number.isFinite(data.activeVisitors) && data.activeVisitors >= 0
              ? data.activeVisitors
              : null
          );
        }
      } catch {
        if (!cancelled) setActiveVisitors(null);
      }
    };

    void refresh();
    const interval = window.setInterval(refresh, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const value = activeVisitors === null
    ? "—"
    : activeVisitors.toLocaleString(en ? "en-US" : "ar-EG");

  return (
    <div
      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-green-900 shadow-sm"
      aria-live="polite"
      aria-label={en ? `Visitors online now: ${value}` : `عدد الزوار المتواجدين الآن: ${value}`}
      title={en ? "Activity recorded during the last 5 minutes" : "النشاط المسجل خلال آخر 5 دقائق"}
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-green-600" aria-hidden="true" />
      <span className="text-[10px] font-semibold sm:text-xs">{en ? "Visitors online now" : "عدد الزوار المتواجدين الآن"}</span>
      <strong className="text-sm tabular-nums text-green-800">{value}</strong>
    </div>
  );
}
