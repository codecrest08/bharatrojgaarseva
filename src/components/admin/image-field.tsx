"use client";

import * as React from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MediaLibrary, type MediaItem } from "@/components/admin/media-library";
import type { ModuleKey } from "@/lib/permissions/roles";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const maxImageBytes = 10 * 1024 * 1024;

function uploadImage(
  file: File,
  folder: string,
  module: ModuleKey,
  action: "create" | "edit",
  onProgress: (progress: number) => void
) {
  return new Promise<MediaItem>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/admin/media");
    request.setRequestHeader("x-admin-content-module", module);
    request.setRequestHeader("x-admin-content-action", action);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new Error("Network error while uploading the image."));
    request.onload = () => {
      let body: { item?: MediaItem; error?: string } = {};
      try {
        body = JSON.parse(request.responseText || "{}") as typeof body;
      } catch {
        reject(new Error("The upload service returned an invalid response."));
        return;
      }
      if (request.status < 200 || request.status >= 300 || !body.item) {
        reject(new Error(body.error || "Image upload failed."));
        return;
      }
      resolve(body.item);
    };
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    request.send(form);
  });
}

/** URL input with direct upload, a media-library picker, and an image preview. */
export function ImageField({
  name,
  defaultValue,
  assetName,
  defaultAssetId = "",
  folder = "banners",
  module = "media_library",
  action = "create",
  showLibrary = true,
}: {
  name: string;
  defaultValue: string;
  assetName?: string;
  defaultAssetId?: string;
  folder?: string;
  module?: ModuleKey;
  action?: "create" | "edit";
  showLibrary?: boolean;
}) {
  const [value, setValue] = React.useState(defaultValue);
  const [assetId, setAssetId] = React.useState(defaultAssetId);
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState("");
  const [progress, setProgress] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const fileInput = React.useRef<HTMLInputElement>(null);
  const isImage = /^(https?:\/\/|\/)/.test(value) && !/\.(pdf|mp4|webm)(\?|$)/i.test(value);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (!imageTypes.has(next.type)) {
      setFile(null);
      setPreviewUrl("");
      setError("Choose a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (next.size > maxImageBytes) {
      setFile(null);
      setPreviewUrl("");
      setError("Image must be 10 MB or smaller.");
      return;
    }
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    setProgress(0);
    setError("");
  }

  async function uploadSelected() {
    if (!file || uploading) return;
    setUploading(true);
    setError("");
    try {
      const item = await uploadImage(file, folder, module, action, setProgress);
      setValue(item.url);
      setAssetId(item._id);
      setFile(null);
      setPreviewUrl("");
      setProgress(100);
      toast.success("Image uploaded and ready to save.");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Image upload failed.";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  }

  function clearImage() {
    setValue("");
    setAssetId("");
    setFile(null);
    setPreviewUrl("");
    setProgress(0);
    setError("");
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Input
          id={name}
          name={name}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setAssetId("");
            setFile(null);
            setPreviewUrl("");
            setError("");
          }}
          placeholder="https://example.com/image.jpg or upload an image"
        />
        {assetName ? <input type="hidden" name={assetName} value={assetId} /> : null}
        <input type="hidden" name="pendingImageUpload" value={file ? "true" : "false"} />
        <Button type="button" variant="outline" onClick={() => fileInput.current?.click()} disabled={uploading}>
          <Upload /> Choose image
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          aria-label="Choose an image to upload"
          onChange={(event) => {
            chooseFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {showLibrary ? (
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            <ImageIcon /> Library
          </Button>
        ) : null}
        {value || file ? (
          <Button type="button" variant="ghost" size="icon" onClick={clearImage} aria-label="Remove image">
            <X />
          </Button>
        ) : null}
      </div>

      {file ? (
        <div className="rounded-xl border bg-muted/30 p-3">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB · preview before upload</p>
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Selected banner preview" className="mt-2 max-h-40 rounded-lg border bg-white object-contain" />
          ) : null}
          {uploading ? (
            <div className="mt-3 space-y-1">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-saffron transition-[width]" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">Uploading {progress}%</p>
            </div>
          ) : (
            <Button type="button" size="sm" className="mt-3" onClick={() => void uploadSelected()}>
              <Upload /> Upload selected image
            </Button>
          )}
        </div>
      ) : null}

      {uploading ? <p className="sr-only" role="status"><Loader2 className="animate-spin" /> Uploading image</p> : null}
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      {value && isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Selected image" className="max-h-40 rounded-lg border bg-muted object-contain" />
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Media library</DialogTitle>
            <DialogDescription>Choose an existing image or upload one from your computer.</DialogDescription>
          </DialogHeader>
          <MediaLibrary
            mode="select"
            imagesOnly
            onSelect={(item) => {
              setValue(item.url);
              setAssetId(item._id);
              setFile(null);
              setPreviewUrl("");
              setError("");
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
