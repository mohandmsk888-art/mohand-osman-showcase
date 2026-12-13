"use client";
import {useEffect} from "react";

export function AmazonRedirect({destination}:{destination:string}) {
  useEffect(()=>{
    const timer=window.setTimeout(()=>window.location.replace(destination),650);
    return ()=>window.clearTimeout(timer);
  },[destination]);
  return <main className="container section flex min-h-[65vh] items-center justify-center">
    <div className="w-full max-w-lg rounded-3xl border border-[var(--line)] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eee2ce] text-2xl text-[#1c3451]">↗</div>
      <p className="kicker mt-6">AMAZON</p>
      <h1 className="title mt-3">جارٍ تحويلك إلى أمازون</h1>
      <p className="mt-4 leading-8 text-[var(--muted)]">لحظات من فضلك، نجهّز لك صفحة الكتاب على أمازون. لا تغلق هذه الصفحة.</p>
      <div className="mx-auto mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#eee2ce]"><div className="h-full w-2/3 animate-pulse rounded-full bg-[#1c3451]"/></div>
      <a href={destination} rel="nofollow sponsored noopener" className="btn btn-dark mt-7 inline-flex">إذا لم تنتقل تلقائيًا، اضغط هنا</a>
    </div>
  </main>;
}
