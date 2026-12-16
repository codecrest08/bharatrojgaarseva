"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { SiteSettings } from "@/models";
import { setActiveStorageProvider } from "@/lib/storage/storage-service";
import { logActivity } from "@/services/activity";
import type { StorageProvider } from "@/types";

const settingsSchema = z.object({
  organizationNameEn: z.string().trim().min(1).max(160),
  organizationNameHi: z.string().trim().max(160),
  websiteUrl: z.union([z.literal(""), z.string().trim().url()]),
  descriptionEn: z.string().trim().max(5000),
  descriptionHi: z.string().trim().max(5000),
  contactEmail: z.union([z.literal(""), z.string().trim().email()]),
  whatsappNumber: z.string().trim().max(40),
  phones: z.string().trim().max(500),
  addressEn: z.string().trim().max(2000),
  addressHi: z.string().trim().max(2000),
});

function readFormValue(formData: FormData, name: string) {
  const value = formData.get(name);
  if (typeof value !== "string") {
    throw new Error(`Missing form value: ${name}`);
  }
  return value;
}

export async function updateSiteSettings(formData: FormData): Promise<void> {
  const admin = await requireAdminAction("settings", "manage_settings");
  const parsed = settingsSchema.safeParse({
    organizationNameEn: readFormValue(formData, "organizationNameEn"),
    organizationNameHi: readFormValue(formData, "organizationNameHi"),
    websiteUrl: readFormValue(formData, "websiteUrl"),
    descriptionEn: readFormValue(formData, "descriptionEn"),
    descriptionHi: readFormValue(formData, "descriptionHi"),
    contactEmail: readFormValue(formData, "contactEmail"),
    whatsappNumber: readFormValue(formData, "whatsappNumber"),
    phones: readFormValue(formData, "phones"),
    addressEn: readFormValue(formData, "addressEn"),
    addressHi: readFormValue(formData, "addressHi"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid site settings.");
  }

  await connectDB();
  await SiteSettings.findOneAndUpdate(
    {},
    {
      $set: {
        organizationName: {
          en: parsed.data.organizationNameEn,
          hi: parsed.data.organizationNameHi,
        },
        websiteUrl: parsed.data.websiteUrl,
        description: {
          en: parsed.data.descriptionEn,
          hi: parsed.data.descriptionHi,
        },
        "contact.email": parsed.data.contactEmail,
        "contact.whatsappNumber": parsed.data.whatsappNumber,
        "contact.phones": parsed.data.phones
          .split(",")
          .map((phone) => phone.trim())
          .filter(Boolean),
        "contact.address": {
          en: parsed.data.addressEn,
          hi: parsed.data.addressHi,
        },
      },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await logActivity({
    adminId: admin.user.id,
    action: "update_site_settings",
    module: "settings",
  });
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
}

export async function setActiveStorageProviderAction(
  provider: StorageProvider,
  formData: FormData
): Promise<void> {
  void formData;
  if (provider !== "cloudinary" && provider !== "firebase") {
    throw new Error("Unsupported storage provider.");
  }

  const admin = await requireAdminAction("settings", "manage_settings");
  await setActiveStorageProvider(provider);
  await logActivity({
    adminId: admin.user.id,
    action: "change_storage_provider",
    module: "settings",
    meta: { provider },
  });
  revalidatePath("/admin/settings/storage");
  revalidatePath("/", "layout");
}
