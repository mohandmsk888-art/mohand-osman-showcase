import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
    const pathname = typeof body.pathname === "string" ? body.pathname.slice(0,300) : "/";
    const pageView = body.pageView === true;
    const event = body.event === "amazon_click" ? "amazon_click" : null;
    const suppliedSlug = typeof body.bookSlug === "string" ? body.bookSlug.slice(0,180) : "";
    const suppliedSource = body.bookSource === "affiliate" ? "affiliate" : body.bookSource === "own" ? "own" : null;
    if (visitorId && !/^[0-9a-f-]{36}$/i.test(visitorId)) return NextResponse.json({ok:false},{status:400});
    if (pageView && (!pathname.startsWith("/") || pathname.startsWith("//"))) return NextResponse.json({ok:false},{status:400});
    if (event && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(suppliedSlug) || !suppliedSource)) return NextResponse.json({ok:false},{status:400});
    const db=getPool(); if(!db) return NextResponse.json({ok:false},{status:503});
    const isAdmin=await isAdminAuthenticated();
    if(!isAdmin && pageView && visitorId) {
      await db.query(
        `INSERT INTO public.site_visitor_stats (visitor_id,last_seen,page_views)
         VALUES ($1,now(),1)
         ON CONFLICT (visitor_id) DO UPDATE
         SET last_seen=now(),page_views=site_visitor_stats.page_views+1`,
        [visitorId]
      );
    } else if(!isAdmin && visitorId) {
      await db.query("UPDATE public.site_visitor_stats SET last_seen=now() WHERE visitor_id=$1",[visitorId]);
    }
    // Keep administrator previews and manual checks out of public popularity rankings.
    if(!isAdmin && event && suppliedSlug && suppliedSource) {
      await db.query(
        `INSERT INTO public.book_engagement_events (source_type,source_slug,event_type,visitor_id)
         VALUES ($1,$2,$3,$4)`,
        [suppliedSource,suppliedSlug,event,visitorId||null]
      );
    } else if(!isAdmin && pageView) {
      try {
        const decoded=decodeURIComponent(pathname);
        let match=decoded.match(/^\/books\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/i);
        if(match) {
          await db.query(
            `INSERT INTO public.book_engagement_events (source_type,source_slug,event_type,visitor_id)
             VALUES ('own',$1,'book_view',$2)`,
            [match[1],visitorId||null]
          );
        } else {
          match=decoded.match(/^\/amazon-books\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/i);
          if(match) await db.query(
            `INSERT INTO public.book_engagement_events (source_type,source_slug,event_type,visitor_id)
             VALUES ('affiliate',$1,'book_view',$2)`,
            [match[1],visitorId||null]
          );
        }
      } catch { /* Malformed paths must not interrupt visitor tracking. */ }
    }
    return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({ok:false},{status:400});
  }
}
