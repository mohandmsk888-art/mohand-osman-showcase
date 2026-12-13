import type { Metadata } from "next";
import RecoveryForm from "./recovery-form";

export const metadata: Metadata = {
  title: "استعادة كلمة مرور الإدارة",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function AdminRecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  const validTokenShape = /^[A-Za-z0-9_-]{40,100}$/.test(token);

  return (
    <main className="container flex min-h-[70vh] items-center justify-center py-16">
      <section className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-white p-8 shadow-sm">
        <p className="kicker">ADMIN SECURITY</p>
        <h1 className="mt-3 text-3xl font-black">استعادة كلمة مرور الإدارة</h1>
        <p className="mt-3 leading-7 text-[var(--muted)]">
          أنشئ كلمة مرور جديدة للموقع. يجب أن يكون رابط الاستعادة صالحًا ولم يُستخدم من قبل.
        </p>
        {validTokenShape ? (
          <RecoveryForm token={token} />
        ) : (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            رابط الاستعادة غير صالح أو غير مكتمل. اطلب إنشاء رابط جديد.
          </p>
        )}
      </section>
    </main>
  );
}
