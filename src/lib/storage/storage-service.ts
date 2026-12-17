import "server-only";

import { nanoid } from "nanoid";
import { connectDB } from "@/lib/db/mongoose";
import { isCloudinaryConfigured, isFirebaseConfigured } from "@/lib/env";
import { MediaAsset, StorageSettings } from "@/models";
import type { StorageProvider } from "@/types";
import {
  deleteFromCloudinary,
  getCloudinaryPrivateUrl,
  uploadToCloudinary,
} from "./cloudinary";
import { deleteFromFirebase, getFirebaseSignedUrl, uploadToFirebase } from "./firebase";
import { matchesSignature } from "./file-signature";
import { countMediaReferences } from "./references";

export const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOC_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const VIDEO_MIME = ["video/mp4", "video/webm"];

/** Public CMS uploads (admin only). */
const ADMIN_ALLOWED = new Set([...IMAGE_MIME, "application/pdf", ...VIDEO_MIME]);
/** Candidate resume uploads. */
export const RESUME_ALLOWED = new Set([...DOC_MIME]);

export async function getActiveStorageProvider(): Promise<StorageProvider> {
  await connectDB();
  const settings = await StorageSettings.findOne();
  if (settings?.activeProvider) return settings.activeProvider as StorageProvider;
  return (process.env.DEFAULT_STORAGE_PROVIDER as StorageProvider) || "cloudinary";
}

export async function setActiveStorageProvider(provider: StorageProvider) {
  if (provider === "cloudinary" && !isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured");
  }
  if (provider === "firebase" && !isFirebaseConfigured()) {
    throw new Error("Firebase Storage is not configured");
  }
  await connectDB();
  await StorageSettings.findOneAndUpdate({}, { activeProvider: provider }, { upsert: true, new: true });
}

export function validateUpload(
  file: { mimeType: string; size: number; buffer?: Buffer },
  allowed: Set<string> = ADMIN_ALLOWED
) {
  if (!allowed.has(file.mimeType)) {
    throw new Error("Unsupported file type");
  }
  const max = file.mimeType.startsWith("video/") ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > max) {
    throw new Error(`File too large (max ${Math.round(max / 1024 / 1024)} MB)`);
  }
  if (file.size === 0) throw new Error("File is empty");
  if (file.buffer && !matchesSignature(file.buffer, file.mimeType)) {
    throw new Error("File content does not match its type");
  }
}

export async function uploadMedia(input: {
  buffer: Buffer;
  originalFileName: string;
  mimeType: string;
  folder?: string;
  altText?: string;
  visibility?: "public" | "private";
  uploadedBy?: string;
  allowed?: Set<string>;
}) {
  validateUpload(
    { mimeType: input.mimeType, size: input.buffer.length, buffer: input.buffer },
    input.allowed
  );
  await connectDB();

  const provider = await getActiveStorageProvider();
  const settings = await StorageSettings.findOne();
  const baseFolder =
    provider === "cloudinary"
      ? settings?.cloudinaryFolder || "bharat-rojgar-seva"
      : settings?.firebaseFolder || "bharat-rojgar-seva";
  const sub = (input.folder || "general").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "general";
  const folder = `${baseFolder}/${sub}`;

  const safeName = `${nanoid(10)}-${input.originalFileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80)}`;
  const isPrivate = input.visibility === "private";

  if (provider === "cloudinary") {
    const uploaded = await uploadToCloudinary({
      buffer: input.buffer,
      folder,
      fileName: safeName,
      mimeType: input.mimeType,
      visibility: input.visibility,
    });
    return MediaAsset.create({
      fileName: safeName,
      originalFileName: input.originalFileName,
      provider,
      providerAssetId: uploaded.publicId,
      url: isPrivate ? "" : uploaded.url,
      mimeType: input.mimeType,
      fileSize: uploaded.bytes,
      width: uploaded.width,
      height: uploaded.height,
      folder: sub,
      altText: input.altText || "",
      visibility: input.visibility || "public",
      uploadedBy: input.uploadedBy,
    });
  }

  const uploaded = await uploadToFirebase({
    buffer: input.buffer,
    folder,
    fileName: safeName,
    mimeType: input.mimeType,
    visibility: input.visibility,
  });

  return MediaAsset.create({
    fileName: safeName,
    originalFileName: input.originalFileName,
    provider,
    providerAssetId: uploaded.path,
    url: uploaded.url,
    mimeType: input.mimeType,
    fileSize: uploaded.bytes,
    folder: sub,
    altText: input.altText || "",
    visibility: input.visibility || "public",
    uploadedBy: input.uploadedBy,
  });
}

/** Deletes from the provider that actually holds the file. Blocked while referenced. */
export async function deleteMedia(assetId: string) {
  await connectDB();
  const asset = await MediaAsset.findById(assetId);
  if (!asset) return;
  const references = await countMediaReferences(asset);
  if (references > 0) {
    throw new Error(`This file is used in ${references} place(s). Remove it there first.`);
  }

  if (asset.provider === "cloudinary") {
    const resourceType = asset.mimeType.startsWith("video/")
      ? "video"
      : asset.mimeType.startsWith("image/")
        ? "image"
        : "raw";
    await deleteFromCloudinary(asset.providerAssetId, resourceType, asset.visibility === "private");
  } else {
    await deleteFromFirebase(asset.providerAssetId);
  }

  await asset.deleteOne();
}

/** Short-lived download URL for private assets; stored URL for public ones. */
export async function getPrivateMediaUrl(assetId: string) {
  await connectDB();
  const asset = await MediaAsset.findById(assetId);
  if (!asset) throw new Error("Asset not found");
  if (asset.visibility !== "private") return asset.url as string;

  if (asset.provider === "firebase") {
    return getFirebaseSignedUrl(asset.providerAssetId);
  }
  return getCloudinaryPrivateUrl(asset.providerAssetId, asset.mimeType);
}

export function getStorageStatus() {
  return {
    cloudinary: { configured: isCloudinaryConfigured(), isPrimaryDefault: true },
    firebase: { configured: isFirebaseConfigured(), isPrimaryDefault: false },
  };
}
