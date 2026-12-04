import { loginAction } from "../actions";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect } from "next/navigation";

export const metadata = { title: "دخول الإدارة" };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdminAuthenticated()) redirect("/admin");
  const params = await searchParams;
  return <main className="container flex min-h-[70vh] items-center justify-center py-16">
    <section className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-white p-8 shadow-sm">
      <p className="kicker">ADMIN ACCESS</p>
      <h1 className="mt-3 text-3xl font-black">لوحة الإدارة</h1>
      <p className="mt-3 leading-7 text-[var(--muted)]">هذه المنطقة مخصصة لمالك الموقع فقط.</p>
      {params.error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">بيانات الدخول غير صحيحة.</p> : null}
      <form action={loginAction} className="mt-7 space-y-4">
        <label className="block text-sm font-bold">البريد الإلكتروني<input name="email" type="email" autoComplete="username" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
        <label className="block text-sm font-bold">كلمة المرور<input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full rounded-xl border border-[var(--line)] p-3" /></label>
        <button className="btn btn-dark w-full" type="submit">تسجيل الدخول</button>
      </form>
    </section>
  </main>;
}
