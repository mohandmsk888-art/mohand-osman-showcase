import { Pool } from "pg";

export type ContactMessage = {
  id: string;
  name: string;
  email: string | null;
  message: string;
  is_read: boolean;
  created_at: Date;
};

let pool: Pool | undefined;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}

export async function saveContactMessage(input: { name: string; email: string | null; message: string }) {
  const db = getPool();
  if (!db) throw new Error("DATABASE_UNAVAILABLE");
  await db.query(
    `INSERT INTO public.contact_messages (name, email, message)
     VALUES ($1, $2, $3)`,
    [input.name, input.email, input.message]
  );
}

export async function listContactMessages(): Promise<{ messages: ContactMessage[]; ready: boolean }> {
  const db = getPool();
  if (!db) return { messages: [], ready: false };
  try {
    const result = await db.query(
      `SELECT id::text, name, email, message, is_read, created_at
         FROM public.contact_messages
        ORDER BY created_at DESC
        LIMIT 200`
    );
    return { messages: result.rows as ContactMessage[], ready: true };
  } catch (error) {
    console.error("Contact messages list failed", error instanceof Error ? error.message : "unknown error");
    return { messages: [], ready: false };
  }
}
