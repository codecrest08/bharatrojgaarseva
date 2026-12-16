"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Check,
  Copy,
  FileText,
  Film,
  Grid2x2,
  List,
  Loader2,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type MediaItem = {
  _id: string;
  url: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  folder: string;
  altText?: string;
  provider: "cloudinary" | "firebase";
  createdAt: string;
};

type Upload = { id: string; name: string; progress: number; error?: string; done?: boolean };

const FOLDERS = ["general", "banners", "events", "companies", "partners", "team", "gallery", "media", "testimonials", "training"];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function uploadFile(
  file: File,
  folder: string,
  onProgress: (pct: number) => void
): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) resolve(body.item as MediaItem);
        else reject(new Error(body.error || "Upload failed"));
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    xhr.send(form);
  });
}

export function MediaLibrary({
  mode = "manage",
  onSelect,
  imagesOnly = false,
  canUpload = true,
  canDelete = true,
}: {
  mode?: "manage" | "select";
  onSelect?: (item: MediaItem) => void;
  imagesOnly?: boolean;
  canUpload?: boolean;
  canDelete?: boolean;
}) {
  const [items, setItems] = React.useState<MediaItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [folders, setFolders] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [q, setQ] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [folder, setFolder] = React.useState("");
  const [provider, setProvider] = React.useState("");
  const [type, setType] = React.useState(imagesOnly ? "image" : "");
  const [sort, setSort] = React.useState("newest");
  const [page, setPage] = React.useState(1);
  const [uploadFolder, setUploadFolder] = React.useState("general");
  const [uploads, setUploads] = React.useState<Upload[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [active, setActive] = React.useState<MediaItem | null>(null);
  const [alt, setAlt] = React.useState("");
  const pageSize = 24;
  const inputRef = React.useRef<HTMLInputElement>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const sp = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sort });
      if (query) sp.set("q", query);
      if (folder) sp.set("folder", folder);
      if (provider) sp.set("provider", provider);
      if (type) sp.set("type", type);
      const res = await fetch(`/api/admin/media?${sp}`, { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not load media");
      setItems(body.items);
      setTotal(body.total);
      setFolders(body.folders || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load media");
    } finally {
      setLoading(false);
    }
  }, [page, query, folder, provider, type, sort]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (!list.length) return;
    const entries: Upload[] = list.map((f) => ({ id: `${f.name}-${f.size}-${Math.random()}`, name: f.name, progress: 0 }));
    setUploads((u) => [...entries, ...u]);
    let ok = 0;
    await Promise.all(
      list.map(async (file, i) => {
        const id = entries[i].id;
        try {
          await uploadFile(file, uploadFolder, (pct) =>
            setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: pct } : x)))
          );
          ok++;
          setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: 100, done: true } : x)));
        } catch (e) {
          const message = e instanceof Error ? e.message : "Upload failed";
          setUploads((u) => u.map((x) => (x.id === id ? { ...x, error: message } : x)));
        }
      })
    );
    if (ok) {
      toast.success(`${ok} file${ok > 1 ? "s" : ""} uploaded`);
      setPage(1);
      void load();
    }
    window.setTimeout(() => setUploads((u) => u.filter((x) => x.error)), 4000);
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete "${item.originalFileName}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/media/${item._id}`, { method: "DELETE" });
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success("File deleted");
      setActive(null);
      void load();
    } else {
      toast.error(body.error || "Could not delete");
    }
  }

  async function saveAlt(item: MediaItem) {
    const res = await fetch(`/api/admin/media/${item._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText: alt }),
    });
    if (res.ok) {
      toast.success("Alt text saved");
      void load();
    } else toast.error("Could not save");
  }

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const isImage = (m: MediaItem) => m.mimeType.startsWith("image/");

  function Thumb({ item, className }: { item: MediaItem; className?: string }) {
    if (isImage(item)) {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={item.url} alt={item.altText || item.originalFileName} className={cn("object-cover", className)} loading="lazy" />;
    }
    return (
      <div className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}>
        {item.mimeType.startsWith("video/") ? <Film className="size-8" /> : <FileText className="size-8" />}
      </div>
    );
  }

  const select = (item: MediaItem) => {
    if (mode === "select" && onSelect) onSelect(item);
    else {
      setActive(item);
      setAlt(item.altText || "");
    }
  };

  return (
    <div className="space-y-4">
      {canUpload ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-white px-4 py-6 text-center transition-colors",
            dragging ? "border-saffron bg-saffron-light" : "border-border"
          )}
        >
          <UploadCloud className="size-8 text-saffron" />
          <p className="text-sm font-medium">Drag and drop files here, or</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button size="sm" onClick={() => inputRef.current?.click()}>
              Choose files
            </Button>
            <select
              aria-label="Upload folder"
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="h-9 rounded-lg border bg-white px-2 text-sm"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP, GIF, PDF (max 10 MB) and MP4/WebM video (max 50 MB). Only upload content you have rights to publish.
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            accept={imagesOnly ? "image/jpeg,image/png,image/webp,image/gif" : "image/*,application/pdf,video/mp4,video/webm"}
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      ) : null}

      {uploads.length > 0 ? (
        <ul className="space-y-1 rounded-xl border bg-white p-3 text-sm" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.id} className="flex items-center gap-3">
              <span className="min-w-0 flex-1 truncate">{u.name}</span>
              {u.error ? (
                <span className="text-destructive">{u.error}</span>
              ) : u.done ? (
                <Check className="size-4 text-green" />
              ) : (
                <div className="h-2 w-32 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-saffron transition-all" style={{ width: `${u.progress}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-2 rounded-xl border bg-white p-3 md:flex-row md:flex-wrap md:items-center">
        <form
          className="relative min-w-[200px] flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(q.trim());
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by file name…" className="pl-9" aria-label="Search media" />
        </form>
        <select value={folder} onChange={(e) => { setPage(1); setFolder(e.target.value); }} className="h-10 rounded-xl border bg-white px-3 text-sm" aria-label="Folder">
          <option value="">All folders</option>
          {[...new Set([...FOLDERS, ...folders])].map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        {!imagesOnly ? (
          <select value={type} onChange={(e) => { setPage(1); setType(e.target.value); }} className="h-10 rounded-xl border bg-white px-3 text-sm" aria-label="File type">
            <option value="">All types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="document">Documents</option>
          </select>
        ) : null}
        <select value={provider} onChange={(e) => { setPage(1); setProvider(e.target.value); }} className="h-10 rounded-xl border bg-white px-3 text-sm" aria-label="Storage provider">
          <option value="">All storage</option>
          <option value="cloudinary">Cloudinary</option>
          <option value="firebase">Firebase</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 rounded-xl border bg-white px-3 text-sm" aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name</option>
          <option value="size">Largest</option>
        </select>
        <div className="flex gap-1 md:ml-auto">
          <Button size="icon" variant={view === "grid" ? "default" : "outline"} onClick={() => setView("grid")} aria-label="Grid view">
            <Grid2x2 />
          </Button>
          <Button size="icon" variant={view === "list" ? "default" : "outline"} onClick={() => setView("list")} aria-label="List view">
            <List />
          </Button>
        </div>
      </div>

      {error ? <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</p> : null}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/40 py-12 text-center text-sm text-muted-foreground">
          No files found. Upload files to build your library.
        </p>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => (
            <button
              type="button"
              key={item._id}
              onClick={() => select(item)}
              className={cn(
                "group overflow-hidden rounded-xl border bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active?._id === item._id && "ring-2 ring-saffron"
              )}
            >
              <Thumb item={item} className="aspect-square w-full" />
              <div className="p-2">
                <p className="truncate text-xs font-medium">{item.originalFileName}</p>
                <p className="text-[11px] text-muted-foreground">{formatSize(item.fileSize)} · {item.provider}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <ul className="divide-y rounded-xl border bg-white">
          {items.map((item) => (
            <li key={item._id}>
              <button type="button" onClick={() => select(item)} className="flex w-full items-center gap-3 p-2 text-left hover:bg-muted/50">
                <Thumb item={item} className="size-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.originalFileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.folder} · {formatSize(item.fileSize)} · {item.provider}
                    {item.width ? ` · ${item.width}×${item.height}` : ""}
                  </p>
                </div>
                <span className="hidden text-xs text-muted-foreground sm:block">{new Date(item.createdAt).toLocaleDateString("en-IN")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{total} file{total === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span>Page {page} of {pageCount}</span>
          <Button size="sm" variant="outline" disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      </div>

      {mode === "manage" && active ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white p-4 shadow-2xl md:inset-x-auto md:right-4 md:bottom-4 md:w-96 md:rounded-xl md:border">
          <div className="flex gap-3">
            <Thumb item={active} className="size-20 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-semibold">{active.originalFileName}</p>
              <p className="text-xs text-muted-foreground">
                {active.mimeType} · {formatSize(active.fileSize)}
                {active.width ? ` · ${active.width}×${active.height}` : ""}
              </p>
              <p className="text-xs text-muted-foreground">Stored on {active.provider}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActive(null)} aria-label="Close details">✕</Button>
          </div>
          <div className="mt-3 space-y-2">
            <Input value={active.url} readOnly aria-label="File URL" className="text-xs" onFocus={(e) => e.currentTarget.select()} />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { void navigator.clipboard.writeText(active.url); toast.success("URL copied"); }}>
                <Copy /> Copy URL
              </Button>
              {canDelete ? (
                <Button size="sm" variant="destructive" onClick={() => void remove(active)}>
                  <Trash2 /> Delete
                </Button>
              ) : null}
            </div>
            {isImage(active) ? (
              <div className="flex gap-2">
                <Input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Alt text (describe the image)" maxLength={200} />
                <Button size="sm" onClick={() => void saveAlt(active)}>Save</Button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
