import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "jana-guest-orders";
const validToken = (value: string | undefined): value is string => Boolean(value && /^[a-f0-9]{64}$/.test(value));
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export const guestOrderingConfigured = () => Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export async function readGuestOrderHash(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return validToken(token) ? hash(token) : null;
}

// Called only by the order Server Action. The raw token never reaches the database.
export async function ensureGuestOrderHash(): Promise<string> {
  const jar = await cookies();
  let token = jar.get(COOKIE_NAME)?.value;
  if (!validToken(token)) token = randomBytes(32).toString("hex");
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return hash(token);
}
