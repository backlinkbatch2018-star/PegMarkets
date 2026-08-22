import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { ANON_COOKIE, mintAnonCookie, verifyAnonCookie } from "@/lib/usage/anon";

/**
 * Clerk session handling + a signed, HttpOnly anonymous identifier used for
 * free-tier usage accounting. No device fingerprinting.
 *
 * If Clerk keys are not configured the app still runs in anonymous-only mode
 * instead of failing every request.
 */
async function withAnonCookie(req: NextRequest): Promise<NextResponse> {
  const existing = req.cookies.get(ANON_COOKIE)?.value;
  const res = NextResponse.next();
  if (await verifyAnonCookie(existing)) return res;
  const { value, maxAge } = await mintAnonCookie();
  res.cookies.set(ANON_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge });
  return res;
}

const clerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

const withClerk = clerkMiddleware(async (_auth, req) => withAnonCookie(req));

export default async function proxy(req: NextRequest, event: Parameters<typeof withClerk>[1]) {
  if (!clerkConfigured) return withAnonCookie(req);
  try {
    return await withClerk(req, event);
  } catch (err) {
    console.error("[proxy] clerk middleware failed, continuing anonymously:", err instanceof Error ? err.message : err);
    return withAnonCookie(req);
  }
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
