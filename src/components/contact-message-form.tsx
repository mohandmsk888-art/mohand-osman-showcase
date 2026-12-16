"use client";

import { FormEvent, useState } from "react";

export function ContactMessageForm({ locale }: { locale: "ar" | "en" }) {
  const en = locale === "en";
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "rate">("idle");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/contact/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (response.status === 429) { setStatus("rate"); return; }
        setError(result.error === "email"
          ? (en ? "Please enter a valid email address." : "يرجى إدخال بريد إلكتروني صحيح.")
          : (en ? "We could not send your message. Please try again later." : "تعذر إرسال رسالتك. حاول مرة أخرى لاحقًا."));
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setError(en ? "Connection problem. Please try again." : "مشكلة في الاتصال. حاول مرة أخرى.");
      setStatus("error");
    }
  }

  const field = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white p-3 text-base";
  return (
    <form onSubmit={submit} className="mt-7 grid gap-5 rounded-2xl border border-[var(--line)] p-5 sm:p-7" dir={en ? "ltr" : "rtl"}>
      <label className="block text-sm font-semibold">
        {en ? "Your name" : "الاسم"}
        <input className={field} name="name" required minLength={2} maxLength={100} autoComplete="name" />
      </label>
      <label className="block text-sm font-semibold">
        {en ? "Email address (optional)" : "البريد الإلكتروني (اختياري)"}
        <input className={field} name="email" type="email" maxLength={254} autoComplete="email" placeholder={en ? "Only used if a reply is needed" : "يُستخدم فقط إذا احتجنا إلى الرد عليك"} />
      </label>
      <label className="block text-sm font-semibold">
        {en ? "Your message" : "رسالتك"}
        <textarea className={field} name="message" required minLength={10} maxLength={5000} rows={7} />
      </label>
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button className="btn btn-dark w-full sm:w-fit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? (en ? "Sending..." : "جارٍ الإرسال...") : (en ? "Send message" : "إرسال الرسالة")}
      </button>
      {status === "success" ? <p role="status" className="text-sm text-green-700">{en ? "Your message has been received. Thank you for contacting us." : "وصلتنا رسالتك بنجاح. شكرًا لتواصلك."}</p> : null}
      {status === "rate" ? <p role="alert" className="text-sm text-amber-700">{en ? "Too many messages in a short time. Please wait and try again." : "تم إرسال رسائل كثيرة خلال وقت قصير. انتظر قليلًا ثم حاول مجددًا."}</p> : null}
      {status === "error" ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      <p className="text-xs leading-6 text-[var(--muted)]">{en ? "Your message is stored privately for review. Your email address is optional and is visible only to the site administrator." : "تُحفظ رسالتك بشكل خاص لمراجعتها. البريد الإلكتروني اختياري ولا يطلع عليه إلا مسؤول الموقع."}</p>
    </form>
  );
}
