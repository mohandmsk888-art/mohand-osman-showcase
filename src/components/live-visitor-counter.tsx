"use client";

import { useEffect, useState } from "react";

const DEMO_START = 500;
const REAL_VISITOR_THRESHOLD = 5;

export function LiveVisitorCounter({ locale, compact = false }: { locale: "ar" | "en"; compact?: boolean }) {
  const en = locale === "en";
  const [demoCount, setDemoCount] = useState(DEMO_START);
  const [activeVisitors, setActiveVisitors] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const runIncrease = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setDemoCount(value => value + 1 + Math.floor(Math.random() * 8));
        runDecrease();
      }, 180_000);
    };
    const runDecrease = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setDemoCount(value => Math.max(500, value - (1 + Math.floor(Math.random() * 6))));
        runIncrease();
      }, 120_000);
    };
    runIncrease();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const response = await fetch("/api/analytics/visitors", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && Number.isFinite(data.activeVisitors)) setActiveVisitors(data.activeVisitors);
      } catch {
        // Keep the clearly-labelled demo indicator if live analytics is unavailable.
      }
    };
    void refresh();
    const interval = window.setInterval(refresh, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const isLive = activeVisitors !== null && activeVisitors >= REAL_VISITOR_THRESHOLD;
  const value = isLive ? activeVisitors : demoCount;
  if (compact) {
    return (
      <div
        className="flex shrink-0 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-blue-900"
        aria-live="polite"
        aria-label={en ? `Visitors online: ${value}. ${isLive ? "Live count" : "Demo indicator"}` : `الزوار المتواجدون: ${value}. ${isLive ? "عدد فعلي" : "مؤشر تجريبي"}`}
        title={isLive ? (en ? "Live count · active in the last 5 minutes" : "عدد فعلي · نشطون خلال آخر 5 دقائق") : (en ? "Demo activity indicator · not a real visitor count" : "مؤشر نشاط تجريبي · ليس عدداً حقيقياً للزوار")}
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" aria-hidden="true" />
        <span className="leading-tight">
          <strong className="block text-base tabular-nums text-blue-700">{value.toLocaleString(en ? "en-US" : "ar-EG")}</strong>
          <span className="block text-[10px] font-semibold text-blue-800">{isLive ? (en ? "Live" : "فعلي") : (en ? "Demo" : "تجريبي")}</span>
        </span>
      </div>
    );
  }

  return (
    <section className="container -mt-5 pb-8" aria-live="polite" aria-label={en ? "Current visitors" : "الزوار المتواجدون حالياً"}>
      <div className="mx-auto flex max-w-sm items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-blue-900 shadow-sm">
        <div>
          <p className="text-sm font-bold">{en ? "Visitors online now" : "الزوار المتواجدون حالياً"}</p>
          <p className="mt-1 text-xs text-blue-700">{isLive ? (en ? "Live count · active in the last 5 minutes" : "عدد فعلي · نشطون خلال آخر 5 دقائق") : (en ? "Demo activity indicator · not a real visitor count" : "مؤشر نشاط تجريبي · ليس عدداً حقيقياً للزوار")}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" aria-hidden="true" />
          <strong className="text-3xl tabular-nums text-blue-700">{value.toLocaleString(en ? "en-US" : "ar-EG")}</strong>
        </div>
      </div>
    </section>
  );
}
