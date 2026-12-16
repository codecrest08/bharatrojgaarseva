import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
import { isFirebaseConfigured } from "@/lib/env";

function getFirebaseApp() {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase Storage is not configured");
  }

  if (getApps().length) return getApps()[0]!;

  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

export async function uploadToFirebase(input: {
  buffer: Buffer;
  folder: string;
  fileName: string;
  mimeType: string;
  visibility?: "public" | "private";
}) {
  getFirebaseApp();
  const bucket = getStorage().bucket();
  const path = `${input.folder}/${Date.now()}-${input.fileName}`;
  const file = bucket.file(path);

  await file.save(input.buffer, {
    metadata: {
      contentType: input.mimeType,
      metadata: {
        visibility: input.visibility || "public",
      },
    },
    resumable: false,
  });

  if (input.visibility !== "private") {
    await file.makePublic().catch(() => undefined);
  }

  const url =
    input.visibility === "private"
      ? ""
      : `https://storage.googleapis.com/${bucket.name}/${encodeURIComponent(path).replace(/%2F/g, "/")}`;

  return {
    path,
    url,
    bytes: input.buffer.length,
  };
}

export async function deleteFromFirebase(path: string) {
  getFirebaseApp();
  await getStorage().bucket().file(path).delete({ ignoreNotFound: true });
}

export async function getFirebaseSignedUrl(path: string, expiresMs = 15 * 60 * 1000) {
  getFirebaseApp();
  const [url] = await getStorage()
    .bucket()
    .file(path)
    .getSignedUrl({
      action: "read",
      expires: Date.now() + expiresMs,
    });
  return url;
}
