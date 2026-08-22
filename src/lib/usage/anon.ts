import { cookies } from "next/headers";

export const ANON_COOKIE = "peg_anon";
const MAX_AGE = 60 * 60 * 24 * 365;

function secret(): string {
  return process.env.ANON_COOKIE_SECRET || process.env.CLERK_SECRET_KEY || "peg-dev-secret";
}

const enc = new TextEncoder();
async function hmac(id: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(id));
  return b64url(new Uint8Array(sig));
}
function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function mintAnonCookie(): Promise<{ id: string; value: string; maxAge: number }> {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const id = b64url(bytes);
  return { id, value: `${id}.${await hmac(id)}`, maxAge: MAX_AGE };
}

export async function verifyAnonCookie(value: string | undefined): Promise<string | null> {
  if (!value) return null;
  const [id, sig] = value.split(".");
  if (!id || !sig || !/^[A-Za-z0-9_-]{16,32}$/.test(id)) return null;
  const expected = await hmac(id);
  if (expected.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0 ? id : null;
}

/** Reads the verified anonymous id from the request cookies (set by proxy.ts). */
export async function getAnonId(): Promise<string | null> {
  const jar = await cookies();
  return verifyAnonCookie(jar.get(ANON_COOKIE)?.value);
}
