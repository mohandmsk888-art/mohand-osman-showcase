import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("Database is unavailable");
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 1,
      ssl: { rejectUnauthorized: false },
    });
  }
  return pool;
}

function safeTokenMatch(provided: string, expected: string) {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "production") {
    return NextResponse.json({ error: "هذه الخدمة غير متاحة." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const expectedToken = process.env.ADMIN_PASSWORD_RESET_TOKEN || "";
  if (!expectedToken) {
    return NextResponse.json({ error: "خدمة الاستعادة غير مفعّلة حاليًا." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  let body: { token?: unknown; password?: unknown; confirmation?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  const confirmation = typeof body.confirmation === "string" ? body.confirmation : "";
  if (!safeTokenMatch(token, expectedToken)) {
    return NextResponse.json({ error: "الرابط غير صالح أو لم يعد متاحًا." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  if (password.length < 12 || password.length > 200 || password !== confirmation) {
    return NextResponse.json({ error: "تحقق من كلمة المرور والتأكيد؛ الحد الأدنى 12 حرفًا." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const passwordHash = await bcrypt.hash(password, 12);
  const db = getPool();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_password_recovery_tokens (
        token_hash TEXT PRIMARY KEY,
        used_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    const consumed = await client.query(
      "INSERT INTO admin_password_recovery_tokens (token_hash) VALUES ($1) ON CONFLICT DO NOTHING RETURNING token_hash",
      [tokenHash]
    );
    if (consumed.rowCount !== 1) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "تم استخدام رابط الاستعادة بالفعل." }, { status: 410, headers: { "Cache-Control": "no-store" } });
    }
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_password_settings (
        environment TEXT PRIMARY KEY,
        password_hash TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await client.query(`
      INSERT INTO admin_password_settings (environment, password_hash, updated_at)
      VALUES ('production', $1, clock_timestamp())
      ON CONFLICT (environment) DO UPDATE
        SET password_hash = EXCLUDED.password_hash,
            updated_at = clock_timestamp()
    `, [passwordHash]);
    await client.query("COMMIT");
    return NextResponse.json({ ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Admin password recovery failed", error);
    return NextResponse.json({ error: "تعذر حفظ كلمة المرور. حاول مرة أخرى." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  } finally {
    client.release();
  }
}
