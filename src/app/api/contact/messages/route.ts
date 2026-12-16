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

// Lightweight per-instance throttling; database-side safeguards can be added later if traffic requires it.
const attempts = new Map<string, number[]>();
function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (attempts.get(key) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 5) { attempts.set(key, recent); return true; }
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) {
    for (const [candidate, times] of attempts) if (!times.some((time) => now - time < 10 * 60 * 1000)) attempts.delete(candidate);
  }
  return false;
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (origin && host && new URL(origin).host !== host) return NextResponse.json({ ok: false }, { status: 403 });

    const body = await request.json();
    // Silent success for bots that fill the hidden honeypot.
    if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const emailValue = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (name.length < 2 || name.length > 100 || message.length < 10 || message.length > 5000) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }
    if (emailValue && (emailValue.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue))) {
      return NextResponse.json({ ok: false, error: "email" }, { status: 400 });
    }
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(forwarded)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

    const db = getPool();
    if (!db) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
    await db.query(
      `INSERT INTO public.contact_messages (name, email, message)
       VALUES ($1, $2, $3)`,
      [name, emailValue || null, message]
    );
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
}
