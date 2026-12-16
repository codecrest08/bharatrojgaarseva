/**
 * Verifies that the leading bytes of a file match the declared MIME type, so a renamed
 * executable or script cannot be uploaded as an image/PDF.
 */
export function matchesSignature(buffer: Buffer, mimeType: string): boolean {
  const b = buffer;
  if (b.length < 12) return false;
  const startsWith = (...bytes: number[]) => bytes.every((v, i) => b[i] === v);

  switch (mimeType) {
    case "image/jpeg":
      return startsWith(0xff, 0xd8, 0xff);
    case "image/png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "image/gif":
      return b.subarray(0, 6).toString("ascii") === "GIF87a" || b.subarray(0, 6).toString("ascii") === "GIF89a";
    case "image/webp":
      return b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP";
    case "application/pdf":
      return b.subarray(0, 5).toString("ascii") === "%PDF-";
    case "video/mp4":
      return b.subarray(4, 8).toString("ascii") === "ftyp";
    case "video/webm":
      return startsWith(0x1a, 0x45, 0xdf, 0xa3);
    case "application/msword":
      return startsWith(0xd0, 0xcf, 0x11, 0xe0);
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return startsWith(0x50, 0x4b, 0x03, 0x04);
    default:
      return false;
  }
}
