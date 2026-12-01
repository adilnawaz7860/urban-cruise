"use client";

import { useCallback, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const MAX_SIZE = 5 * 1024 * 1024;

/**
 * A single image slot: an upload area when empty, a preview with actions when filled.
 * Shows the newly picked `file` if there is one, otherwise the saved `url`.
 */
export function ImageUpload({
  label,
  file,
  url,
  multiple,
  onSelect,
  onRemove,
}: {
  label: string;
  file?: File | null;
  url?: string;
  /** Lets several files be picked at once; onSelect then runs once per file */
  multiple?: boolean;
  onSelect: (file: File) => void;
  onRemove?: () => void;
}) {
  const [error, setError] = useState("");

  const previewRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      if (!file) {
        img.src = url || "";
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
      return () => URL.revokeObjectURL(objectUrl);
    },
    [file, url]
  );

  function pick(list?: FileList | null) {
    const picked = Array.from(list || []).slice(0, multiple ? undefined : 1);
    if (picked.length === 0) return;
    let problem = "";
    for (const item of picked) {
      if (!ACCEPT.split(",").includes(item.type)) {
        problem = "Only JPEG, PNG, WebP and GIF images are allowed";
      } else if (item.size > MAX_SIZE) {
        problem = "Image must be smaller than 5MB";
      } else {
        onSelect(item);
      }
    }
    setError(problem);
  }

  const filled = Boolean(file || url);

  const input = (
    <input
      type="file"
      accept={ACCEPT}
      multiple={multiple}
      className="sr-only"
      aria-label={label}
      onChange={(e) => {
        pick(e.target.files);
        e.target.value = "";
      }}
    />
  );

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files);
        }}
      >
        {filled ? (
          <div className="overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={previewRef} alt={label} className="h-40 w-full object-cover" />
            <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/30 p-2">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
                <RefreshCw className="h-3.5 w-3.5" /> Change
                {input}
              </label>
              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
        ) : (
          <label className="flex h-[13.25rem] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 p-4 text-center transition-colors hover:border-primary hover:bg-primary/5 focus-within:ring-2 focus-within:ring-ring">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ImagePlus className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold">{multiple ? "Upload images" : "Upload image"}</span>
            <span className="text-xs text-muted-foreground">
              Click or drag and drop · JPEG, PNG, WebP, GIF · max 5MB
            </span>
            {input}
          </label>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
