"use client";

import { useEffect, useState } from "react";

const DEMO_START = 500;
const REAL_VISITOR_THRESHOLD = 5;

export function LiveVisitorCounter({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [demoCount, setDemoCount] = useState(DEMO_START);
  const [activeVisitors, setActiveVisitors] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const runDecrease = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setDemoCount(value => Math.max(DEMO_START, value - (1 + Math.floor(Math.random() * 6))));
        runIncrease();
      }, 120_000);
    };
    const runIncrease = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setDemoCount(value => value + 1 + Math.floor(Math.random() * 8));
        runDecrease();
      }, 180_000);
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
        // Keep the clearly-labelled demo count if live analytics is unavailable.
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
  return (
    <div
      className="inline-flex max-w-full items-center gap-2.5 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-green-900 shadow-sm"
      aria-live="polite"
      aria-label={en ? `Visitors online now: ${value}. ${isLive ? "Live count" : "Demo"}` : `عدد الزوار المتواجدين الآن: ${value}. ${isLive ? "فعلي" : "تجريبي"}`}
      title={isLive ? (en ? "Live count · active in the last 5 minutes" : "عدد فعلي · زوار نشطون خلال آخر 5 دقائق") : (en ? "Demo count · not real visitors yet" : "عدد تجريبي · ليس عدد زيارات حقيقية بعد")}
    >
      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-600" aria-hidden="true" />
      <span className="text-xs font-semibold sm:text-sm">{en ? "Visitors online now" : "عدد الزوار المتواجدين الآن"}</span>
      <strong className="text-base tabular-nums text-green-800">{value.toLocaleString(en ? "en-US" : "ar-EG")}</strong>
      <span className="whitespace-nowrap rounded-md bg-green-100 px-2 py-1 text-[11px] font-bold text-green-800">{isLive ? (en ? "Live" : "فعلي") : (en ? "Demo" : "تجريبي")}</span>
    </div>
  );
}
