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

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET || process.env.JWT_SECRET,
  });

  if (!token?.id && !isPublicAdmin) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (token?.id && token.needsPasswordChange && pathname !== "/admin/initial-password") {
    return NextResponse.redirect(new URL("/admin/initial-password", request.url));
  }

  if (token?.id && isLogin) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
