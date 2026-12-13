import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getAdminPasswordState } from "@/lib/admin-password";

const COOKIE_NAME = "mohand_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function getSecret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(value);
}

export async function createAdminSession(email: string) {
  const token = await new SignJWT({ role: "admin", email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(getSecret());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function isAdminAuthenticated() {
  // Public admin access is intentionally limited to the dedicated experimental preview branch.
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "feature/amazon-book-import") return true;
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    if (payload.role !== "admin" || typeof payload.email !== "string" || typeof payload.iat !== "number") return false;
    const passwordState = await getAdminPasswordState();
    if (passwordState.changedAt && payload.iat <= Math.floor(passwordState.changedAt.getTime() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
