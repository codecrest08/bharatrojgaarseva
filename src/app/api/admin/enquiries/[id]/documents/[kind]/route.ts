import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { authorizeApi, json } from "@/lib/admin/api";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { can } from "@/lib/permissions/roles";
import { getPrivateMediaUrl } from "@/lib/storage/storage-service";
import { ContactEnquiry, MediaAsset } from "@/models";
import { logActivity } from "@/services/activity";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string; kind: string }> }
) {
  const auth = await authorizeApi(request, "enquiries", "view");
  if ("response" in auth) return auth.response;
  if (!can(auth.session.user.role, "enquiries", "view")) return json({ error: "Forbidden" }, 403);

  const { id, kind } = await context.params;
  if (!isObjectId(id) || !["aadhaar", "passport"].includes(kind)) {
    return json({ error: "Invalid document request" }, 400);
  }

  try {
    await connectDB();
    const enquiry = await ContactEnquiry.findById(id)
      .select("aadhaarAsset passportAsset")
      .lean();
    const assetId = kind === "aadhaar" ? enquiry?.aadhaarAsset : enquiry?.passportAsset;
    if (!assetId) return json({ error: "Document not found" }, 404);

    const asset = await MediaAsset.findById(assetId).select("visibility").lean();
    if (!asset || asset.visibility !== "private") {
      return json({ error: "Document not found" }, 404);
    }
    const url = await getPrivateMediaUrl(String(assetId));
    if (!url) return json({ error: "Document unavailable" }, 404);

    await logActivity({
      adminId: auth.session.user.id,
      action: `view_${kind}_document`,
      module: "enquiries",
      entityId: id,
    });
    return NextResponse.redirect(url, {
      status: 302,
      headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
    });
  } catch (error) {
    console.error("Could not serve private enquiry document:", error);
    return json({ error: "Document unavailable" }, 500);
  }
}
