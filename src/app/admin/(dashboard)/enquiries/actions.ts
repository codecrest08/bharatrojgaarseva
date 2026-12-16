"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry } from "@/models";
import { logActivity } from "@/services/activity";

const statuses = ["new", "contacted", "in_progress", "approved", "rejected", "resolved"] as const;

export async function updateEnquiry(
  id: string,
  _previous: { ok: boolean; message?: string; error?: string },
  formData: FormData
) {
  try {
    const admin = await requireAdminAction("enquiries", "edit");
    if (!isObjectId(id)) return { ok: false, error: "Invalid enquiry." };

    const status = String(formData.get("status") || "");
    const internalNotes = String(formData.get("internalNotes") || "").trim();
    if (!statuses.includes(status as (typeof statuses)[number])) {
      return { ok: false, error: "Select a valid enquiry status." };
    }
    if (internalNotes.length > 5000) {
      return { ok: false, error: "Notes must be 5,000 characters or fewer." };
    }

    await connectDB();
    const enquiry = await ContactEnquiry.findById(id);
    if (!enquiry) return { ok: false, error: "Enquiry not found." };
    enquiry.status = status;
    enquiry.internalNotes = internalNotes;
    enquiry.isRead = true;
    await enquiry.save();

    await logActivity({
      adminId: admin.user.id,
      action: "update_enquiry",
      module: "enquiries",
      entityId: id,
    });
    revalidatePath("/admin/enquiries");
    revalidatePath(`/admin/enquiries/${id}`);
    return { ok: true, message: "Enquiry updated." };
  } catch (error) {
    console.error("Could not update enquiry:", error);
    return { ok: false, error: "Could not update this enquiry. Please try again." };
  }
}
