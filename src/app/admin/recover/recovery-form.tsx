"use client";

import { useState } from "react";

export default function RecoveryForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password.length < 12) {
      setStatus("error");
      setMessage("يجب أن تتكون كلمة المرور من 12 حرفًا أو أكثر.");
      return;
    }
    if (password !== confirmation) {
      setStatus("error");
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/admin/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ token, password, confirmation }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(result.error || "تعذر إتمام الاستعادة. قد يكون الرابط منتهيًا أو مستخدمًا.");
        return;
      }
      setStatus("success");
      setPassword("");
      setConfirmation("");
      setMessage("تم تغيير كلمة المرور. يمكنك الآن تسجيل الدخول.");
    } catch {
      setStatus("error");
      setMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.");
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4" autoComplete="off">
      <label className="block text-sm font-bold">
        كلمة المرور الجديدة
        <input
          name="new_password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3"
        />
      </label>
      <label className="block text-sm font-bold">
        تأكيد كلمة المرور
        <input
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3"
        />
      </label>
      {message ? (
        <p role={status === "error" ? "alert" : "status"} className={status === "error" ? "rounded-xl bg-red-50 p-3 text-sm text-red-700" : "rounded-xl bg-green-50 p-3 text-sm text-green-800"}>
          {message}
        </p>
      ) : null}
      {status === "success" ? (
        <a href="/admin/login" className="btn btn-dark block w-full text-center">
          الانتقال إلى تسجيل الدخول
        </a>
      ) : (
        <button className="btn btn-dark w-full" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "جارٍ حفظ كلمة المرور..." : "حفظ كلمة المرور الجديدة"}
        </button>
      )}
      <p className="text-xs leading-6 text-[var(--muted)]">
        الرابط صالح لاستخدام واحد فقط. بعد نجاح العملية لن يمكن استخدامه مرة أخرى.
      </p>
    </form>
  );
}
