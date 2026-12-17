import "server-only";

import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "@/lib/env";

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured");
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export async function uploadToCloudinary(input: {
  buffer: Buffer;
  folder: string;
  fileName: string;
  mimeType: string;
  visibility?: "public" | "private";
}) {
  const client = configureCloudinary();
  const resourceType = input.mimeType.startsWith("video/")
    ? "video"
    : input.mimeType.startsWith("image/")
      ? "image"
      : "raw";

  return new Promise<{
    publicId: string;
    url: string;
    bytes: number;
    width?: number;
    height?: number;
  }>((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: input.folder,
        public_id: resourceType === "raw" ? input.fileName : input.fileName.replace(/\.[^.]+$/, ""),
        resource_type: resourceType,
        type: input.visibility === "private" ? "authenticated" : "upload",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          bytes: result.bytes,
          width: result.width,
          height: result.height,
        });
      }
    );
    stream.end(input.buffer);
  });
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType = "image",
  isPrivate = false
) {
  const client = configureCloudinary();
  await client.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: isPrivate ? "authenticated" : "upload",
  });
}

/** Time-limited signed download URL for an authenticated (private) Cloudinary asset. */
export function getCloudinaryPrivateUrl(
  publicId: string,
  mimeType: string,
  expiresInSeconds = 15 * 60
) {
  const client = configureCloudinary();
  const resourceType = mimeType.startsWith("video/")
    ? "video"
    : mimeType.startsWith("image/")
      ? "image"
      : "raw";
  const format = resourceType === "raw" ? "" : mimeType.split("/")[1]?.replace("jpeg", "jpg") || "";
  return client.utils.private_download_url(publicId, format, {
    resource_type: resourceType,
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
  });
}

