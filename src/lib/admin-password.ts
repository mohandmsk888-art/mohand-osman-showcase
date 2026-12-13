import { Pool } from "pg";

let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

function getEnvironmentKey() {
  return process.env.VERCEL_ENV === "preview" ? "preview" : "production";
}

export async function getAdminPasswordState(): Promise<{ hash: string; changedAt: Date | null }> {
  const db = getPool();
  if (!db) return { hash: process.env.ADMIN_PASSWORD_HASH || "", changedAt: null };
  try {
    const result = await db.query(
      "SELECT password_hash, updated_at FROM admin_password_settings WHERE environment = $1 LIMIT 1",
      [getEnvironmentKey()]
    );
    const row = result.rows[0];
    return row
      ? { hash: String(row.password_hash), changedAt: row.updated_at ? new Date(row.updated_at) : null }
      : { hash: process.env.ADMIN_PASSWORD_HASH || "", changedAt: null };
  } catch (error) {
    if ((error as { code?: string })?.code === "42P01") {
      return { hash: process.env.ADMIN_PASSWORD_HASH || "", changedAt: null };
    }
    throw error;
  }
}

export async function saveAdminPasswordHash(passwordHash: string) {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL is not configured");
  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_password_settings (
      environment TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await db.query(`
    INSERT INTO admin_password_settings (environment, password_hash, updated_at)
    VALUES ($1, $2, clock_timestamp())
    ON CONFLICT (environment) DO UPDATE
      SET password_hash = EXCLUDED.password_hash,
          updated_at = clock_timestamp()
  `, [getEnvironmentKey(), passwordHash]);
}
