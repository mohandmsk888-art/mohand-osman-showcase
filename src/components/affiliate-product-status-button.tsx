"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { changeAffiliateProductStatusInlineAction } from "@/app/admin/affiliate/actions";

type Props = {
  id: string;
  status: "draft" | "published";
  en: boolean;
};

const errorMessages: Record<string, { en: string; ar: string }> = {
  validation: { en: "Please check the product details and try again.", ar: "راجع بيانات المنتج وحاول مرة أخرى." },
  invalid_category: { en: "Choose a valid category and matching subcategory.", ar: "اختر تصنيفًا رئيسيًا وقسمًا فرعيًا متوافقين." },
  title_image: { en: "Add the product title and an HTTPS image before publishing.", ar: "أضف عنوان المنتج ورابط صورة HTTPS قبل النشر." },
  migration_pending: { en: "A required database update is pending.", ar: "هناك تحديث مطلوب لقاعدة البيانات لم يُطبّق بعد." },
  locked: { en: "Amazon Products publishing is currently locked.", ar: "نشر منتجات أمازون متوقف حاليًا." },
  tag: { en: "Configure the Amazon Associates tracking tag first.", ar: "اضبط معرّف تتبع Amazon Associates أولًا." },
  rating: { en: "The product rating does not meet the publishing requirement.", ar: "تقييم المنتج لا يحقق شرط النشر." },
  monthly_bought: { en: "The monthly purchase count does not meet the requirement.", ar: "عدد المشتريات الشهرية لا يحقق شرط النشر." },
  category_limit: { en: "This category already has the maximum number of published products.", ar: "وصل هذا التصنيف إلى الحد الأقصى للمنتجات المنشورة." },
  publish: { en: "The product could not be published. Check its required details.", ar: "تعذر نشر المنتج. راجع البيانات المطلوبة." },
};

export function AffiliateProductStatusButton({ id, status: initialStatus, en }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setMessage("");
    setIsError(false);

    startTransition(async () => {
      const result = await changeAffiliateProductStatusInlineAction(formData);
      if (!result.ok) {
        const copy = errorMessages[result.errorCode];
        setMessage(copy ? (en ? copy.en : copy.ar) : (en ? "The action failed. Please try again." : "تعذر تنفيذ العملية. حاول مرة أخرى."));
        setIsError(true);
        return;
      }

      setStatus(result.status);
      setMessage(en ? "Affiliate product updated." : "تم تحديث منتج العمولة.");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <form onSubmit={handleSubmit}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={status === "published" ? "draft" : "published"} />
        <button className="text-sm font-bold underline disabled:cursor-wait disabled:opacity-60" type="submit" disabled={pending}>
          {pending ? (en ? "Saving…" : "جارٍ الحفظ…") : status === "published" ? (en ? "Unpublish" : "إلغاء النشر") : (en ? "Publish" : "نشر")}
        </button>
      </form>
      {message ? (
        <p role={isError ? "alert" : "status"} aria-live="polite" className={isError ? "w-full rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800" : "w-full rounded-lg bg-green-50 px-3 py-2 text-xs text-green-800"}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
