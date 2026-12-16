import "server-only";

import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { can, type ModuleKey } from "@/lib/permissions/roles";
import type { PermissionAction } from "@/types";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients / same-origin GET navigation
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Authenticates an admin API request and checks module permissions (and CSRF for writes). */
export async function authorizeApi(
  request: Request,
  module: ModuleKey,
  action: PermissionAction
): Promise<{ session: NonNullable<Awaited<ReturnType<typeof getAdminSession>>> } | { response: NextResponse }> {
  if (request.method !== "GET" && request.method !== "HEAD" && !sameOrigin(request)) {
    return { response: json({ error: "Invalid origin" }, 403) };
  }
  const session = await getAdminSession();
  if (!session) return { response: json({ error: "Unauthorized" }, 401) };
  if (session.user.needsPasswordChange) {
    return { response: json({ error: "Change your password before continuing." }, 403) };
  }
  if (!can(session.user.role, module, action)) {
    return { response: json({ error: "Forbidden" }, 403) };
  }
  return { session };
}
