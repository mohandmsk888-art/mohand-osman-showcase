"use client";

import { useState, type ReactNode } from "react";

export function SavedAffiliateStatusTabs({publishedCount,draftCount,publishedContent,draftContent,locale}:{publishedCount:number;draftCount:number;publishedContent:ReactNode;draftContent:ReactNode;locale:string}) {
  const [active,setActive]=useState<"published"|"draft">("published");
  const en=locale==="en";
  const tabs=[{id:"published" as const,label:en?"Published":"المنشورة",count:publishedCount},{id:"draft" as const,label:en?"Unpublished":"غير المنشورة",count:draftCount}];
  return <div>
    <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={en?"Publication status":"حالة النشر"}>
      {tabs.map(tab=><button key={tab.id} type="button" role="tab" aria-selected={active===tab.id} onClick={()=>setActive(tab.id)} className={active===tab.id?"rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-bold text-white":"rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--foreground)]"}>{tab.label} <span className="ms-1 opacity-75">({tab.count})</span></button>)}
    </div>
    <div role="tabpanel">{active==="published"?publishedContent:draftContent}</div>
  </div>;
}
