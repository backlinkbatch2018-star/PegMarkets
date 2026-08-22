import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { ANON_COOKIE, mintAnonCookie, verifyAnonCookie } from "@/lib/usage/anon";

/**
 * Clerk session handling + a signed, HttpOnly anonymous identifier used for
 * free-tier usage accounting. No device fingerprinting.
 */
export default clerkMiddleware(async (_auth, req) => {
  const existing = req.cookies.get(ANON_COOKIE)?.value;
  if (await verifyAnonCookie(existing)) return NextResponse.next();
  const res = NextResponse.next();
  const { value, maxAge } = await mintAnonCookie();
  res.cookies.set(ANON_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge });
  return res;
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
