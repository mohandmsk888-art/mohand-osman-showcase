"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function getVisitorId() {
  try {
    let id = localStorage.getItem("showcase_visitor_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("showcase_visitor_id", id);
    }
    return id;
  } catch {
    return "";
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let stopped = false;
    const send = (pageView: boolean) => {
      const visitorId = getVisitorId();
      if (!visitorId || stopped) return;
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitorId, pathname, pageView }),
        keepalive: true,
      }).catch(() => {});
    };
    send(true);
    const heartbeat = window.setInterval(() => send(false), 30_000);
    return () => {
      stopped = true;
      window.clearInterval(heartbeat);
    };
  }, [pathname]);
  return null;
}
