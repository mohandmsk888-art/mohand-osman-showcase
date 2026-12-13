import { changeAdminPasswordAction } from "@/app/admin/actions";

export function AdminPasswordForm({ locale, error }: { locale: string; error?: string }) {
  const en = locale === "en";
  const messages: Record<string, { ar: string; en: string }> = {
    current: { ar: "كلمة المرور الحالية غير صحيحة.", en: "The current password is incorrect." },
    mismatch: { ar: "كلمتا المرور الجديدتان غير متطابقتين.", en: "The new passwords do not match." },
    weak: { ar: "كلمة المرور الجديدة يجب أن تكون 12 حرفاً على الأقل.", en: "The new password must be at least 12 characters." },
    unavailable: { ar: "تعذر حفظ كلمة المرور. تحقق من اتصال قاعدة البيانات ثم حاول مجدداً.", en: "Could not save the password. Check the database connection and try again." },
  };
  return <section className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5">
    <details>
      <summary className="cursor-pointer text-base font-black">{en ? "Security & password" : "الأمان وكلمة المرور"}</summary>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{en ? "Change your admin password without editing Vercel environment variables. You will be signed out on all devices after the change." : "غيّر كلمة مرور الإدارة دون تعديل متغيرات Vercel. سيتم تسجيل الخروج من جميع الأجهزة بعد التغيير."}</p>
      {error && messages[error] ? <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{en ? messages[error].en : messages[error].ar}</p> : null}
      <form action={changeAdminPasswordAction} className="mt-4 grid gap-3">
        <label className="text-sm font-bold">{en ? "Current password" : "كلمة المرور الحالية"}<input name="current_password" type="password" autoComplete="current-password" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
        <label className="text-sm font-bold">{en ? "New password (12 characters minimum)" : "كلمة المرور الجديدة (12 حرفاً على الأقل)"}<input name="new_password" type="password" minLength={12} autoComplete="new-password" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
        <label className="text-sm font-bold">{en ? "Confirm new password" : "تأكيد كلمة المرور الجديدة"}<input name="confirm_password" type="password" minLength={12} autoComplete="new-password" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
        <button type="submit" className="btn btn-dark w-full">{en ? "Update password" : "تغيير كلمة المرور"}</button>
      </form>
    </details>
  </section>;
}
