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

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const body = await request.json();
    if (typeof body.isRead !== "boolean") return NextResponse.json({ ok: false }, { status: 400 });
    const db = getPool();
    if (!db) return NextResponse.json({ ok: false }, { status: 503 });
    const result = await db.query("UPDATE public.contact_messages SET is_read=$1 WHERE id=$2 RETURNING id", [body.isRead, id]);
    return NextResponse.json({ ok: result.rowCount === 1 }, { status: result.rowCount === 1 ? 200 : 404, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const db = getPool();
    if (!db) return NextResponse.json({ ok: false }, { status: 503 });
    const result = await db.query("DELETE FROM public.contact_messages WHERE id=$1 RETURNING id", [id]);
    return NextResponse.json({ ok: result.rowCount === 1 }, { status: result.rowCount === 1 ? 200 : 404, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
