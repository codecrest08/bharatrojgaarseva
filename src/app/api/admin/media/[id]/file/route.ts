import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { authorizeApi, json } from "@/lib/admin/api";
import { isObjectId } from "@/lib/admin/resource-utils";
import { can } from "@/lib/permissions/roles";
import { getPrivateMediaUrl } from "@/lib/storage/storage-service";
import { logActivity } from "@/services/activity";

export const runtime = "nodejs";

/**
 * Authenticated access to private files (e.g. candidate resumes). Issues a short-lived
 * signed URL from the owning provider and redirects to it.
 */
export async function GET(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi(request, "candidates", "view");
  if ("response" in auth) return auth.response;
  if (!can(auth.session.user.role, "candidates", "view")) return json({ error: "Forbidden" }, 403);
  const { id } = await ctx.params;
  if (!isObjectId(id)) return json({ error: "Invalid id" }, 400);
  try {
    const url = await getPrivateMediaUrl(id);
    if (!url) return json({ error: "File unavailable" }, 404);
    await logActivity({ adminId: auth.session.user.id, action: "download_private_file", module: "candidates", entityId: id });
    return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "no-store" } });
  } catch {
    return json({ error: "File unavailable" }, 404);
  }
}
