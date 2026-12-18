import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/app/lib/auth";

const publicPwaPaths = new Set([
  "/manifest.webmanifest",
  "/assets/icon.webp",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/assets/apple-touch-icon.png",
]);

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (publicPwaPaths.has(path)) return NextResponse.next();
  if (path === "/api/auth/login") return NextResponse.next();
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (path === "/login") {
    return session ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (!session) {
    if (path.startsWith("/api/")) return NextResponse.json({ message: "Silakan masuk kembali." }, { status: 401 });
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if ((path === "/status" || path.startsWith("/status/")) && session.role !== "dev") {
    return new NextResponse("Akses hanya untuk developer.", { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png).*)"],
};
