import type { NextRequest } from "next/server";
import { authorizeApi, json } from "@/lib/admin/api";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { MediaAsset } from "@/models";
import { countMediaReferences } from "@/lib/storage/references";
import { deleteMedia } from "@/lib/storage/storage-service";
import { logActivity } from "@/services/activity";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, ctx: Ctx) {
  const auth = await authorizeApi(request, "media_library", "view");
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;
  if (!isObjectId(id)) return json({ error: "Invalid id" }, 400);
  await connectDB();
  const asset = await MediaAsset.findById(id).lean();
  if (!asset) return json({ error: "Not found" }, 404);
  const references = await countMediaReferences(asset as { _id: unknown; url?: string });
  return json({ item: JSON.parse(JSON.stringify(asset)), references });
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  const auth = await authorizeApi(request, "media_library", "edit");
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;
  if (!isObjectId(id)) return json({ error: "Invalid id" }, 400);
  const body = (await request.json().catch(() => ({}))) as { altText?: string };
  await connectDB();
  const asset = await MediaAsset.findByIdAndUpdate(
    id,
    { $set: { altText: String(body.altText ?? "").slice(0, 200) } },
    { new: true }
  ).lean();
  if (!asset) return json({ error: "Not found" }, 404);
  await logActivity({ adminId: auth.session.user.id, action: "update", module: "media_library", entityId: id });
  return json({ item: JSON.parse(JSON.stringify(asset)) });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const auth = await authorizeApi(request, "media_library", "delete");
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;
  if (!isObjectId(id)) return json({ error: "Invalid id" }, 400);
  try {
    await deleteMedia(id);
    await logActivity({ adminId: auth.session.user.id, action: "delete", module: "media_library", entityId: id });
    return json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return json({ error: message }, /used in/i.test(message) ? 409 : 500);
  }
}
