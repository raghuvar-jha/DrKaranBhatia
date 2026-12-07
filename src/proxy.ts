import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

/**
 * Keeps people who aren't signed in out of the admin. (Next.js used to call this
 * file "middleware".) It's the first check, not the only one: everything that
 * reads or changes data calls requireAdmin() too.
 */
export const proxy = NextAuth(authConfig).auth((request) => {
  const { pathname, search } = request.nextUrl;
  if (request.auth || pathname === "/admin/login") return;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { ok: false, message: "Please sign in." },
      { status: 401 },
    );
  }
  const login = new URL("/admin/login", request.nextUrl);
  if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
});

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
