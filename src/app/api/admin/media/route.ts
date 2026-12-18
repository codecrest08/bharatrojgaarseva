import type { NextRequest } from "next/server";
import { authorizeApi, json } from "@/lib/admin/api";
import { connectDB } from "@/lib/db/mongoose";
import { escapeRegex } from "@/lib/admin/resource-utils";
import { MediaAsset } from "@/models";
import { uploadMedia } from "@/lib/storage/storage-service";
import { logActivity } from "@/services/activity";

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { originalFileName: 1 },
  size: { fileSize: -1 },
};

export async function GET(request: NextRequest) {
  const auth = await authorizeApi(request, "media_library", "view");
  if ("response" in auth) return auth.response;

  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(60, Math.max(6, Number(sp.get("pageSize")) || 24));
  const filter: Record<string, unknown> = { visibility: "public" };
  const q = (sp.get("q") || "").trim().slice(0, 80);
  if (q) filter.originalFileName = new RegExp(escapeRegex(q), "i");
  const folder = sp.get("folder");
  if (folder) filter.folder = String(folder);
  const provider = sp.get("provider");
  if (provider === "cloudinary" || provider === "firebase") filter.provider = provider;
  const type = sp.get("type");
  if (type === "image") filter.mimeType = /^image\//;
  else if (type === "video") filter.mimeType = /^video\//;
  else if (type === "document") filter.mimeType = /^application\//;
  await connectDB();
  const [items, total, folders] = await Promise.all([
    MediaAsset.find(filter)
      .sort(SORTS[sp.get("sort") || "newest"] || SORTS.newest)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    MediaAsset.countDocuments(filter),
    MediaAsset.distinct("folder", { visibility: "public" }),
  ]);
  return json({ items, total, page, pageSize, folders });
}

export async function POST(request: NextRequest) {
  const contentModule = request.headers.get("x-admin-content-module");
  const contentAction = request.headers.get("x-admin-content-action");
  const isContentImageUpload =
    (contentModule === "jobs" || contentModule === "events") &&
    (contentAction === "create" || contentAction === "edit");
  const auth = isContentImageUpload
    ? await authorizeApi(request, contentModule, contentAction)
    : await authorizeApi(request, "media_library", "create");
  if ("response" in auth) return auth.response;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "No file provided" }, 400);
    const buffer = Buffer.from(await file.arrayBuffer());
    const folder = String(form.get("folder") || "general");
    const altText = String(form.get("altText") || "").slice(0, 200);

    const asset = await uploadMedia({
      buffer,
      originalFileName: file.name.slice(0, 160),
      mimeType: file.type,
      folder,
      altText,
      visibility: "public",
      uploadedBy: auth.session.user.id,
    });
    await logActivity({
      adminId: auth.session.user.id,
      action: "upload",
      module: isContentImageUpload ? contentModule : "media_library",
      entityId: String(asset._id),
    });
    return json({ item: JSON.parse(JSON.stringify(asset)) }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: number }).code
        : undefined;
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const safeMessage = message
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[MongoDB URI redacted]")
      .slice(0, 500);
    console.error("Admin media upload failed", {
      errorName,
      errorCode,
      message: safeMessage,
    });

    if (errorCode === 13 || /not authorized|insufficient privileges/i.test(message)) {
      return json({ error: "The database account does not have permission to save media assets." }, 500);
    }
    if (errorCode === 18 || /authentication failed/i.test(message)) {
      return json({ error: "The database rejected its credentials. Check the production MONGODB_URI." }, 500);
    }
    if (/Cloudinary is not configured/i.test(message)) {
      return json({ error: "Cloudinary is not configured on the server." }, 500);
    }
    if (/invalid signature|invalid api.?key|authentication|unauthorized/i.test(message)) {
      return json(
        { error: "Cloudinary rejected the upload. Verify the production Cloudinary credentials." },
        502
      );
    }
    if (/Unsupported|too large|empty|does not match|not configured/i.test(message)) {
      return json({ error: message }, 400);
    }
    if (
      /MongoServerSelectionError|MongoNetworkError|MongooseServerSelectionError|ECONN|ETIMEDOUT|ENOTFOUND|timeout|network/i.test(
        `${errorName} ${message}`
      )
    ) {
      return json(
        { error: "Could not connect to MongoDB or the image storage service. Check production network and storage configuration." },
        502
      );
    }
    return json({ error: "Image upload failed. Diagnostic details were logged on the server." }, 500);
  }
}
