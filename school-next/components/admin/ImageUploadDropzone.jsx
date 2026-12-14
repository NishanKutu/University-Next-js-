"use client";

import * as React from "react";
import { uploadImageToCloudinary } from "@/api/uploadApi";
import {
  UploadCloud,
  Loader2,
  X,
  Link2,
  Image as ImageIcon,
} from "lucide-react";

export default function ImageUploadDropzone({
  label,
  value = "",
  onChange,
  folder = "university_cms/cms",
  aspectHint = "Recommended: High-resolution JPG, PNG, or WEBP (Max 8MB)",
}) {
  const inputRef = React.useRef(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [showUrlInput, setShowUrlInput] = React.useState(false);

  const processFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please drop a valid image file (JPG, PNG, WEBP, SVG).");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const res = await uploadImageToCloudinary(file, folder);
      onChange(res.url);
    } catch (err) {
      setError(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        {label && (
          <label className="block text-xs font-semibold text-foreground">
            {label}
          </label>
        )}
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-amber-500"
        >
          <Link2 className="h-3 w-3" />
          <span>{showUrlInput ? "Hide URL input" : "Paste URL instead"}</span>
        </button>
      </div>

      {/* Drag & Drop Zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`group relative flex min-h-35 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-all ${
          isDragging
            ? "border-amber-500 bg-amber-500/10"
            : "border-border/80 bg-background/70 hover:border-amber-500/60 hover:bg-background"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
            <p className="text-xs font-semibold text-foreground">
              Uploading to Cloudinary...
            </p>
          </div>
        ) : value ? (
          <div className="relative h-44 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label || "Uploaded preview"}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/65 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-md">
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Drop or Click to Replace</span>
              </span>
            </div>
            <button
              type="button"
              title="Remove image"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="absolute top-2.5 right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-950/80 text-white transition-colors hover:bg-destructive"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 p-6 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-500 transition-transform group-hover:scale-105">
              <ImageIcon className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              Drag & drop an image here, or{" "}
              <span className="text-amber-500 underline">browse device</span>
            </p>
            <p className="text-[11px] text-muted-foreground">{aspectHint}</p>
          </div>
        )}
      </div>

      {/* Optional Manual URL Fallback */}
      {showUrlInput && (
        <input
          type="url"
          placeholder="https://res.cloudinary.com/..."
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-border/80 bg-background/90 px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-amber-500 focus:outline-none"
        />
      )}

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
