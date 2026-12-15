import { NextResponse } from "next/server";
import { Pool } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
let pool: Pool | undefined;

function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

export async function GET() {
  try {
    const db = getPool();
    if (!db) return NextResponse.json({ activeVisitors: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
    const result = await db.query(
      `SELECT COUNT(*)::int AS active_visitors
         FROM public.site_visitor_stats
        WHERE last_seen >= now() - interval '5 minutes'`
    );
    return NextResponse.json(
      { activeVisitors: Number(result.rows[0]?.active_visitors ?? 0) },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ activeVisitors: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
