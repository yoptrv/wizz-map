import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { sessionSchema } from "@/app/lib/schemas";
import type { LoginInput, Role, Session } from "@/app/types/survey";

const deriveKey = promisify(scrypt);
export const SESSION_COOKIE = "wizzmaps_session";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("Konfigurasi sesi belum siap.");
  return value;
}

async function signingKey() {
  return crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"],
  );
}

export async function verifyCredentials(input: LoginInput): Promise<Role | null> {
  secret();
  const accounts = [
    { role: "surveyor", username: process.env.SURVEYOR_USERNAME, hash: process.env.SURVEYOR_PASSWORD_HASH },
    { role: "dev", username: process.env.DEV_USERNAME, hash: process.env.DEV_PASSWORD_HASH },
  ] as const;
  for (const account of accounts) {
    if (!account.username || !account.hash || !/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(account.hash)) {
      throw new Error("Konfigurasi akun belum siap.");
    }
  }
  if (accounts[0].username === accounts[1].username) throw new Error("Username akun harus berbeda.");
  const account = accounts.find((candidate) => candidate.username === input.username);
  // An unknown username still performs scrypt to reduce account enumeration.
  const [salt, hash] = (account ?? accounts[0]).hash!.split(":");
  const actual = await deriveKey(input.password, salt, 64) as Buffer;
  const valid = timingSafeEqual(actual, Buffer.from(hash, "hex"));
  return valid && account ? account.role : null;
}

export async function createSession(role: Role): Promise<string> {
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ role, issuedAt, expiresAt: issuedAt + SESSION_SECONDS })).toString("base64url");
  const signature = await crypto.subtle.sign("HMAC", await signingKey(), new TextEncoder().encode(payload));
  return `${payload}.${Buffer.from(signature).toString("base64url")}`;
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token || token.length > 2048) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 2 || !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))) return null;
    const [payload, signature] = parts;
    const valid = await crypto.subtle.verify(
      "HMAC", await signingKey(), Buffer.from(signature, "base64url"), new TextEncoder().encode(payload),
    );
    if (!valid) return null;
    const parsed = sessionSchema.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")));
    if (!parsed.success) return null;
    const now = Math.floor(Date.now() / 1000);
    const session = parsed.data;
    if (session.expiresAt <= now || session.issuedAt > now || session.expiresAt - session.issuedAt !== SESSION_SECONDS) return null;
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}
