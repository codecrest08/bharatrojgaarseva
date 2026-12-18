"use server";

import bcrypt from "bcryptjs";
import { auth, signOut } from "@/auth";
import { connectDB } from "@/lib/db/mongoose";
import { isObjectId } from "@/lib/admin/resource-utils";
import { AdminUser } from "@/models/AdminUser";

export async function logoutAdmin() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function changeAdminPassword(
  _previous: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !isObjectId(userId)) return { error: "Your session has expired. Sign in again." };
  if (session.user.role === "employer") {
    return { error: "You do not have permission to change this account password." };
  }

  const currentPassword = formData.get("currentPassword");
  const newPassword = formData.get("newPassword");
  const confirmPassword = formData.get("confirmPassword");
  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !currentPassword
  ) {
    return { error: "Enter your current and new passwords." };
  }
  if (newPassword.length < 12) return { error: "The new password must be at least 12 characters." };
  if (newPassword !== confirmPassword) return { error: "The new passwords do not match." };
  if (newPassword === currentPassword) return { error: "Choose a password different from your current one." };

  await connectDB();
  const user = await AdminUser.findById(userId).select("passwordHash needsPasswordChange");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return { error: "Your current password is incorrect." };
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  user.needsPasswordChange = false;
  await user.save();
  await signOut({ redirectTo: "/admin/login?passwordChanged=1" });
  return {};
}
