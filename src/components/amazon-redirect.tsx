"use client";
// Include optional book metadata so outbound affiliate clicks can be measured.
import {useEffect} from "react";

function getVisitorId() {
  try {
    let id = localStorage.getItem("showcase_visitor_id");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("showcase_visitor_id", id); }
    return id;
  } catch { return ""; }
}

export function AmazonRedirect({destination,bookSlug,bookSource}:{destination:string;bookSlug?:string;bookSource?:"own"|"affiliate"}) {
  useEffect(()=>{
    let active=true;
    if(bookSlug && bookSource) {
      const visitorId=getVisitorId();
      fetch("/api/analytics/track",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({visitorId,event:"amazon_click",bookSlug,bookSource}),keepalive:true}).catch(()=>{});
    }
    const timer=window.setTimeout(()=>{if(active)window.location.replace(destination);},650);
    return ()=>{active=false;window.clearTimeout(timer);};
  },[destination,bookSlug,bookSource]);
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
