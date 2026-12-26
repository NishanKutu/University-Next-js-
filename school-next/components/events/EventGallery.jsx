"use client";

import * as React from "react";
import Image from "next/image";
import { LightGallery, LightGalleryItem } from "@lightgallery/react";
import Thumbnail from "@lightgallery/react/plugins/thumbnail";
import Zoom from "@lightgallery/react/plugins/zoom";
import { Images, ZoomIn } from "lucide-react";

const PLUGINS = [Thumbnail, Zoom];

export default function EventGallery({ images = [], title = "Event" }) {
  const gallery = React.useMemo(
    () =>
      (Array.isArray(images) ? images : []).filter(
        (url) => typeof url === "string" && url.trim() !== "",
      ),
    [images],
  );

  const [sizes, setSizes] = React.useState({});

  React.useEffect(() => {
    if (gallery.length === 0) return undefined;

    let cancelled = false;

    const probeSize = (url) =>
      new Promise((resolve) => {
        const probe = new window.Image();
        probe.onload = () =>
          resolve({
            url,
            width: probe.naturalWidth,
            height: probe.naturalHeight,
          });
        probe.onerror = () => resolve({ url, width: 0, height: 0 });
        probe.src = url;
      });

    Promise.all(gallery.map(probeSize)).then((results) => {
      if (cancelled) return;
      setSizes(
        Object.fromEntries(
          results
            .filter((item) => item.width > 0 && item.height > 0)
            .map((item) => [
              item.url,
              { width: item.width, height: item.height },
            ]),
        ),
      );
    });

    return () => {
      cancelled = true;
    };
  }, [gallery]);

  const items = React.useMemo(
    () =>
      gallery.map((url, idx) => {
        const size = sizes[url];
        return {
          src: url,
          thumb: url,
          alt: `${title} — campus moment ${idx + 1}`,
          caption: `${title} • Campus Moment ${idx + 1}`,
          ...(size ? { lgSize: `${size.width}-${size.height}` } : {}),
        };
      }),
    [gallery, sizes, title],
  );

  if (gallery.length === 0) return null;

  const licenseKey =
    process.env.NEXT_PUBLIC_LIGHTGALLERY_LICENSE_KEY || "0000-0000-000-0000";

  // lightGallery v3 captures item data when triggers mount. Remount once
  // after the natural sizes load so every item carries lgSize for the
  // zoom-from-thumbnail open animation.
  const sizeKey = gallery
    .map((url) => {
      const size = sizes[url];
      return size ? `${size.width}x${size.height}` : "pending";
    })
    .join("|");

  return (
    <div className="rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
          <Images className="h-4 w-4 text-amber-500" />
          <span>Campus Moments Gallery</span>
        </h3>
        <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
        </span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        Click any photo to open the lightbox.
      </p>

      <LightGallery
        key={sizeKey}
        plugins={PLUGINS}
        className="event-gallery-theme"
        licenseKey={licenseKey}
        thumbnail={{
          animateThumb: true,
          thumbWidth: 84,
          thumbHeight: "56px",
          thumbMargin: 8,
        }}
        zoom={{ scale: 1.5 }}
        download={false}
        speed={400}
        backdropDuration={300}
      >
        <div
          className={`mt-4 gap-3 ${
            gallery.length === 1 ? "columns-1" : "columns-2"
          }`}
        >
          {gallery.map((url, idx) => {
            const size = sizes[url];
            const aspectRatio = size
              ? `${size.width} / ${size.height}`
              : "4 / 3";

            return (
              <LightGalleryItem
                key={`${url}-${idx}`}
                href={url}
                item={items[idx]}
                aria-label={`Open photo ${idx + 1} of ${gallery.length} in Campus Moments Gallery`}
                className="group mb-3 block break-inside-avoid rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
              >
                <span
                  className="relative block w-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-md transition-all duration-300 group-hover:border-amber-500/50 group-hover:shadow-lg"
                  style={{ aspectRatio }}
                >
                  <Image
                    src={url}
                    alt={`${title} campus moment ${idx + 1}`}
                    fill
                    sizes="(max-width: 1024px) 45vw, 220px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-end justify-end bg-gradient-to-t from-slate-950/45 via-transparent to-transparent p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-slate-950/70 text-white backdrop-blur-md">
                      <ZoomIn className="h-3.5 w-3.5 text-amber-400" />
                    </span>
                  </span>
                </span>
              </LightGalleryItem>
            );
          })}
        </div>
      </LightGallery>
    </div>
  );
}
