import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLocale } from "@/lib/locale";
import { listContactMessages } from "@/lib/contact-messages";
import { MessageControls } from "./message-controls";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getLocale()) === "en" ? "Visitor Messages" : "رسائل الزوار" };
}

export default async function AdminMessagesPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const locale = await getLocale();
  const en = locale === "en";
  const { messages, ready } = await listContactMessages();
  const unread = messages.filter((message) => !message.is_read).length;
  return (
    <main className="container section">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="kicker">PRIVATE INBOX</p><h1 className="title mt-3">{en ? "Visitor messages" : "رسائل الزوار"}</h1><p className="mt-2 text-sm text-[var(--muted)]">{en ? `${messages.length} messages · ${unread} unread` : `${messages.length} رسالة · ${unread} غير مقروءة`}</p></div>
        <Link href="/admin" className="btn btn-outline">{en ? "Back to dashboard" : "العودة إلى لوحة الإدارة"}</Link>
      </div>
      {!ready ? <div role="alert" className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">{en ? "The messages table is not available yet. Apply the contact_messages migration to the database, then refresh this page." : "جدول الرسائل غير متاح بعد. يجب تطبيق ترحيل contact_messages على قاعدة البيانات، ثم تحديث هذه الصفحة."}</div> : null}
      <div className="mt-8 grid gap-4">
        {messages.map((message) => (
          <article key={message.id} className="rounded-2xl border border-[var(--line)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-lg font-bold">{message.name}</h2><p className="mt-1 text-xs text-[var(--muted)]">{new Date(message.created_at).toLocaleString(en ? "en-US" : "ar-EG")}</p>{message.email ? <a className="mt-2 inline-block text-sm underline" href={`mailto:${message.email}`} dir="ltr">{message.email}</a> : <p className="mt-2 text-sm text-[var(--muted)]">{en ? "No reply email provided" : "لم يقدّم بريدًا للرد"}</p>}</div>
              <span className={message.is_read ? "rounded-full bg-[var(--surface)] px-3 py-1 text-xs" : "rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-900"}>{message.is_read ? (en ? "Read" : "مقروءة") : (en ? "Unread" : "غير مقروءة")}</span>
            </div>
            <p className="mt-5 whitespace-pre-wrap break-words leading-8">{message.message}</p>
            <MessageControls id={message.id} isRead={message.is_read} locale={locale} />
          </article>
        ))}
        {ready && messages.length === 0 ? <p className="rounded-xl bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">{en ? "No visitor messages yet." : "لا توجد رسائل من الزوار حتى الآن."}</p> : null}
      </div>
    </main>
  );
}
