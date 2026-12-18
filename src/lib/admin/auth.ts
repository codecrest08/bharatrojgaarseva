import "server-only";

import { io } from "next/cache";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { can, requirePermission, type ModuleKey } from "@/lib/permissions/roles";
import type { PermissionAction } from "@/types";

export async function getAdminSession() {
  await io();
  const session = await auth();
  if (!session?.user?.id || !session.user.role) {
    return null;
  }
  return session;
}

export async function requireAdmin(
  module?: ModuleKey,
  action: PermissionAction = "view"
) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (session.user.needsPasswordChange) {
    redirect("/admin/initial-password");
  }
  if (
    (session.user.role === "employer" && !module) ||
    (module && !can(session.user.role, module, action))
  ) {
    redirect(session.user.role === "employer" ? "/admin/jobs" : "/admin/dashboard");
  }
  return session;
}

export async function requireAdminAction(
  module: ModuleKey,
  action: PermissionAction
) {
  const session = await getAdminSession();
  if (!session?.user?.role) {
    throw new Error("Unauthorized");
  }
  if (session.user.needsPasswordChange) {
    throw new Error("Unauthorized");
  }
  requirePermission(session.user.role, module, action);
  return session;
}

export { roleLabel } from "./labels";
