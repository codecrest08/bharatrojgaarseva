"use client";

import * as React from "react";
import { ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MediaLibrary } from "@/components/admin/media-library";

/** URL input with a media-library picker and preview. Submits the URL under `name`. */
export function ImageField({ name, defaultValue }: { name: string; defaultValue: string }) {
  const [value, setValue] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const isImage = /^(https?:\/\/|\/)/.test(value) && !/\.(pdf|mp4|webm)(\?|$)/i.test(value);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input id={name} name={name} value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://… or choose from library" />
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          <ImageIcon /> Library
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="icon" onClick={() => setValue("")} aria-label="Clear image">
            <X />
          </Button>
        ) : null}
      </div>
      {value && isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Preview" className="max-h-32 rounded-lg border bg-muted object-contain" />
      ) : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Media library</DialogTitle>
            <DialogDescription>Choose an existing file or upload a new one.</DialogDescription>
          </DialogHeader>
          <MediaLibrary
            mode="select"
            imagesOnly
            onSelect={(item) => {
              setValue(item.url);
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
