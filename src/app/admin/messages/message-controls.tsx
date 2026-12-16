"use client";

import { useState } from "react";

export function MessageControls({ id, isRead, locale }: { id: string; isRead: boolean; locale: "ar" | "en" }) {
  const en = locale === "en";
  const [read, setRead] = useState(isRead);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function toggleRead() {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !read }),
      });
      if (!response.ok) throw new Error("update");
      setRead(!read);
    } catch { setError(en ? "Could not update status." : "تعذر تحديث الحالة."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm(en ? "Delete this message permanently?" : "هل تريد حذف هذه الرسالة نهائيًا؟")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("delete");
      window.location.reload();
    } catch { setError(en ? "Could not delete this message." : "تعذر حذف الرسالة."); setBusy(false); }
  }
  return <div className="mt-4 flex flex-wrap items-center gap-4">
    <button type="button" disabled={busy} onClick={toggleRead} className="text-sm font-semibold underline">{read ? (en ? "Mark unread" : "تحديد كغير مقروءة") : (en ? "Mark read" : "تحديد كمقروءة")}</button>
    <button type="button" disabled={busy} onClick={remove} className="text-sm font-semibold text-red-700 underline">{en ? "Delete" : "حذف"}</button>
    {error ? <span role="alert" className="text-xs text-red-700">{error}</span> : null}
  </div>;
}
