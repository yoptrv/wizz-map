import { NextResponse } from "next/server";
import { createSession, SESSION_COOKIE, SESSION_SECONDS, sessionCookieOptions, verifyCredentials } from "@/app/lib/auth";
import { loginSchema } from "@/app/lib/schemas";
import { releaseLoginAttempt, reserveLoginAttempt } from "@/app/lib/rate-limit";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ message: "Asal permintaan tidak diizinkan." }, { status: 403 });
  }
  // Hosting must overwrite x-forwarded-for with a trusted client IP.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limit = reserveLoginAttempt(ip);
  if (!limit.allowed) {
    return NextResponse.json({ message: "Terlalu banyak percobaan. Coba lagi setelah 15 menit." }, {
      status: 429, headers: { "Retry-After": String(limit.retryAfter), "Cache-Control": "no-store" },
    });
  }
  const input = loginSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Isi username dan kata sandi yang valid." }, { status: 400 });
  try {
    const role = await verifyCredentials(input.data);
    if (!role) return NextResponse.json({ message: "Username atau kata sandi salah. Silakan coba lagi." }, { status: 401 });
    const token = await createSession(role);
    releaseLoginAttempt(ip);
    const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge: SESSION_SECONDS });
    return response;
  } catch {
    releaseLoginAttempt(ip);
    return NextResponse.json({ message: "Login belum tersedia. Hubungi pengelola untuk memeriksa konfigurasi akun." }, { status: 503 });
  }
}
