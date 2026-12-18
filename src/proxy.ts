import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const localeCookie = request.cookies.get("locale")?.value;
  const response = NextResponse.next();

  if (!localeCookie) {
    response.cookies.set("locale", "hi", { path: "/" });
  }

  const isAdminRoute = pathname.startsWith("/admin");
  const isLogin = pathname === "/admin/login";
  const isForgotPassword = pathname === "/admin/forgot-password";
  const isPublicAdmin = isLogin || isForgotPassword;
  const isAuthApi = pathname.startsWith("/api/auth");

  if (!isAdminRoute || isAuthApi) {
    return response;
  }

  const forwardedProtocol = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .replace(/:$/, "");
  const secureCookie =
    (forwardedProtocol || request.nextUrl.protocol.replace(/:$/, "")) === "https";

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET || process.env.JWT_SECRET,
    secureCookie,
  });

  if (!token?.id && !isPublicAdmin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (token?.id && token.needsPasswordChange && pathname !== "/admin/initial-password") {
    return NextResponse.redirect(new URL("/admin/initial-password", request.url));
  }

  if (token?.id && isLogin) {
    const home = token.role === "employer" ? "/admin/jobs" : "/admin/dashboard";
    return NextResponse.redirect(new URL(home, request.url));
  }

  if (token?.id && token.role === "employer") {
    const canManageContent =
      /^\/admin\/(?:jobs|events)\/?$/.test(pathname) ||
      /^\/admin\/(?:jobs|events)\/(?:new|[^/]+\/edit)\/?$/.test(pathname) ||
      (token.needsPasswordChange === true && pathname === "/admin/initial-password");
    if (!canManageContent) {
      return NextResponse.redirect(new URL("/admin/jobs", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
