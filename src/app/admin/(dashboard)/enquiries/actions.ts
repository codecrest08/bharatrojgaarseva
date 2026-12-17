"use server";

import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requireAdminAction } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry } from "@/models";
import { logActivity } from "@/services/activity";

const statuses = ["new", "pending", "contacted", "in_progress", "approved", "rejected", "resolved"] as const;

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
    const rejectionReason = String(formData.get("rejectionReason") || "").trim();
    if (!statuses.includes(status as (typeof statuses)[number])) {
      return { ok: false, error: "Select a valid enquiry status." };
    }
    if (internalNotes.length > 5000) {
      return { ok: false, error: "Notes must be 5,000 characters or fewer." };
    }
    if (rejectionReason.length > 1000) {
      return { ok: false, error: "The rejection reason must be 1,000 characters or fewer." };
    }

    await connectDB();
    const enquiry = await ContactEnquiry.findById(id);
    if (!enquiry) return { ok: false, error: "Enquiry not found." };
    if (status === "rejected" && rejectionReason.length < 5) {
      return { ok: false, error: "Enter a rejection reason of at least 5 characters." };
    }
    if (
      enquiry.enquiryKind === "employment" &&
      ["approved", "rejected"].includes(enquiry.status) &&
      status !== enquiry.status
    ) {
      return { ok: false, error: "This enquiry already has a final decision." };
    }
    const changed = enquiry.status !== status;
    const now = new Date();
    enquiry.status = status;
    enquiry.internalNotes = internalNotes;
    enquiry.isRead = true;
    if (status === "approved" && changed) {
      enquiry.approvedAt = now;
      enquiry.approvedBy = new mongoose.Types.ObjectId(admin.user.id);
    }
    if (status === "rejected") {
      enquiry.rejectionReason = rejectionReason;
      if (changed) {
        enquiry.rejectedAt = now;
        enquiry.rejectedBy = new mongoose.Types.ObjectId(admin.user.id);
      }
    }
    if (changed) {
      enquiry.statusHistory = [
        ...(enquiry.statusHistory || []),
        {
          status,
          note: status === "rejected" ? rejectionReason : "",
          at: now,
          by: new mongoose.Types.ObjectId(admin.user.id),
        },
      ];
    }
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
