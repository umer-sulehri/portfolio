import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "umer_admin_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const isPublicAdminAuthRoute =
      pathname === "/admin/login" || pathname === "/admin/setup";

    if (!isPublicAdminAuthRoute) {
      const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
      if (!hasCookie) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
