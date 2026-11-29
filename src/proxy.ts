import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_SESSION_COOKIE } from "./i18n/config";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected =
    pathname === "/me" ||
    pathname.startsWith("/me/") ||
    pathname === "/helper" ||
    pathname.startsWith("/helper/");

  if (!isProtected) {
    return NextResponse.next();
  }

  const isAuthed = request.cookies.get(AUTH_SESSION_COOKIE)?.value === "1";
  if (!isAuthed) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/me", "/me/:path*", "/helper", "/helper/:path*"],
};
