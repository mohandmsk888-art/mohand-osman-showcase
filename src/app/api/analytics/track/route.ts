import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";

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
    const pathname = typeof body.pathname === "string" ? body.pathname.slice(0, 300) : "/";
    const pageView = body.pageView === true;
    if (!/^[0-9a-f-]{36}$/i.test(visitorId) || !pathname.startsWith("/") || pathname.startsWith("//")) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const db = getPool();
    if (!db) return NextResponse.json({ ok: false }, { status: 503 });
    await db.query(
      `INSERT INTO public.site_visitor_stats (visitor_id, last_seen, page_views)
       VALUES ($1, now(), $2)
       ON CONFLICT (visitor_id) DO UPDATE
       SET last_seen = now(), page_views = site_visitor_stats.page_views + EXCLUDED.page_views`,
      [visitorId, pageView ? 1 : 0],
    );
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
