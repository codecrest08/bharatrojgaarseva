"use server";

import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requireAdminAction } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry, JobApplication } from "@/models";
import { logActivity } from "@/services/activity";
import { updateApplicationStatus } from "@/services/applications";

export type DecisionResult = { ok: true; message: string } | { ok: false; error: string };

export async function decideApplication(
  kind: "job" | "enquiry",
  id: string,
  status: "approved" | "rejected",
  reason = ""
): Promise<DecisionResult> {
  const reasonText = reason.trim();
  if (kind !== "job" && kind !== "enquiry") {
    return { ok: false, error: "Invalid application type." };
  }
  if (status !== "approved" && status !== "rejected") {
    return { ok: false, error: "Invalid application decision." };
  }
  if (!isObjectId(id)) return { ok: false, error: "Invalid application." };
  if (status === "rejected" && (reasonText.length < 5 || reasonText.length > 1000)) {
    return { ok: false, error: "Enter a rejection reason between 5 and 1,000 characters." };
  }

  try {
    const moduleKey = kind === "job" ? "applications" : "enquiries";
    const admin = await requireAdminAction(moduleKey, "edit");
    await connectDB();

    if (kind === "job") {
      const application = await JobApplication.findById(id).select("status").lean();
      if (!application) return { ok: false, error: "Application not found." };
      if (["approved", "rejected", "selected", "joined"].includes(String(application.status))) {
        return { ok: false, error: "This application has already received a final decision." };
      }
      await updateApplicationStatus({
        applicationId: id,
        status,
        note: status === "rejected" ? reasonText : "",
        adminId: admin.user.id,
      });
    } else {
      const enquiry = await ContactEnquiry.findOne({ _id: id, enquiryKind: "employment" });
      if (!enquiry) return { ok: false, error: "Employment application not found." };
      if (enquiry.status === "approved" || enquiry.status === "rejected") {
        return { ok: false, error: "This application has already received a final decision." };
      }
      const now = new Date();
      const adminId = mongoose.isValidObjectId(admin.user.id)
        ? new mongoose.Types.ObjectId(admin.user.id)
        : undefined;
      enquiry.status = status;
      enquiry.isRead = true;
      if (status === "approved") {
        enquiry.approvedAt = now;
        enquiry.approvedBy = adminId;
      } else {
        enquiry.rejectedAt = now;
        enquiry.rejectedBy = adminId;
        enquiry.rejectionReason = reasonText;
      }
      enquiry.statusHistory = [
        ...(enquiry.statusHistory || []),
        { status, note: status === "rejected" ? reasonText : "", at: now, by: adminId },
      ];
      await enquiry.save();
    }

    try {
      await logActivity({
        adminId: admin.user.id,
        action: status === "approved" ? "approve_application" : "reject_application",
        module: "applications",
        entityId: id,
      });
    } catch (error) {
      console.error("Application decision saved, but activity logging failed:", error);
    }
    revalidatePath("/admin/applications");
    revalidatePath(`/admin/applications/${kind}-${id}`);
    if (kind === "enquiry") {
      revalidatePath("/admin/enquiries");
      revalidatePath(`/admin/enquiries/${id}`);
    }
    return { ok: true, message: status === "approved" ? "Application approved." : "Application rejected." };
  } catch (error) {
    console.error("Could not update application decision:", error);
    return { ok: false, error: "Could not save this decision. Please try again." };
  }
}
