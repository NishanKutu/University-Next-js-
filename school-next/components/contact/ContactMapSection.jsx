"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Navigation,
  Orbit,
  Compass,
  Layers,
  Copy,
  Check,
} from "lucide-react";
import { defaultContactData } from "@/lib/contactFallbackData";

export default function ContactMapSection({
  mapConfig = defaultContactData.mapConfig,
}) {
  const merged = { ...defaultContactData.mapConfig, ...mapConfig };
  const campuses =
    Array.isArray(merged.campuses) && merged.campuses.length > 0
      ? merged.campuses
      : [];

  const [selectedCampusIdx, setSelectedCampusIdx] = React.useState(0);
  const [mapType, setMapType] = React.useState("m"); // "m" = standard roadmap, "k" = satellite
  const [copiedCoords, setCopiedCoords] = React.useState(false);

  const activeCampus = campuses[selectedCampusIdx] || {
    label: merged.campusName,
    address: merged.address,
    lat: merged.lat,
    lng: merged.lng,
    zoom: merged.zoom,
  };

  const activeLat = Number(activeCampus.lat ?? merged.lat) || 27.6788;
  const activeLng = Number(activeCampus.lng ?? merged.lng) || 85.3806;
  const activeZoom = Number(activeCampus.zoom ?? merged.zoom) || 15;
  const activeName = activeCampus.label || merged.campusName;
  const activeAddress = activeCampus.address || merged.address;

  const resolvedEmbedSrc =
    merged.embedUrl &&
    merged.embedUrl.trim().length > 0 &&
    selectedCampusIdx === 0
      ? merged.embedUrl.trim()
      : `https://maps.google.com/maps?q=${activeLat},${activeLng}&z=${activeZoom}&t=${mapType}&output=embed`;

  const externalDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeLat},${activeLng}`;

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(
        `${activeLat.toFixed(4)}, ${activeLng.toFixed(4)}`,
      );
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      setCopiedCoords(false);
    }
  };

  return (
    <motion.section
      id="campus-map"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 pt-6 pb-20 sm:px-6 lg:px-8"
    >
      {/* Section Header & Campus Switcher */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Compass className="h-3.5 w-3.5" />
            <span>{merged.eyebrow}</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {merged.title}
          </h2>
          {merged.subtitle && (
            <p className="mt-1.5 max-w-2xl text-xs text-muted-foreground sm:text-sm">
              {merged.subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {campuses.length > 1 && (
            <div
              role="tablist"
              aria-label="Campus locations"
              className="inline-flex rounded-full border border-border/80 bg-card/85 p-1 backdrop-blur-md"
            >
              {campuses.map((campus, idx) => {
                const isSelected = idx === selectedCampusIdx;
                return (
                  <button
                    key={campus.id || idx}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCampusIdx(idx)}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {campus.label}
                  </button>
                );
              })}
            </div>
          )}

          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-fit rounded-full border-border/80 bg-card/85 px-5 backdrop-blur-md hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400"
          >
            <a href={externalDirectionsUrl} target="_blank" rel="noreferrer">
              <Navigation className="mr-2 h-3.5 w-3.5 text-amber-500" />
              <span>{merged.directionsLabel}</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Interactive Map Frame Container */}
      <div className="relative overflow-hidden rounded-3xl border border-border/85 bg-card/90 p-2 shadow-2xl backdrop-blur-md sm:p-3">
        {/* Top Floating Coordinate Telemetry & Map-Mode Bar */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/85 px-4 py-2.5 text-xs backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
            </span>
            <span className="font-bold text-foreground">{activeName}</span>
            <span className="hidden text-muted-foreground sm:inline">•</span>
            <span className="hidden text-muted-foreground md:inline">
              {activeAddress}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Map vs Satellite Toggle */}
            <button
              type="button"
              onClick={() => setMapType((prev) => (prev === "m" ? "k" : "m"))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-amber-500/50"
            >
              <Layers className="h-3 w-3 text-amber-500" />
              <span>{mapType === "m" ? "Satellite View" : "Roadmap View"}</span>
            </button>

            {/* One-Click Copy GPS Telemetry */}
            <button
              type="button"
              onClick={handleCopyCoords}
              title="Copy GPS coordinates"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-amber-500/50 hover:text-foreground"
            >
              <Orbit className="h-3.5 w-3.5 text-amber-500" />
              <span>
                {activeLat.toFixed(4)}° N, {activeLng.toFixed(4)}° E
              </span>
              {copiedCoords ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <Copy className="h-3 w-3 opacity-70" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive Map Iframe */}
        <div className="relative h-[360px] w-full overflow-hidden rounded-2xl bg-muted sm:h-[440px]">
          <iframe
            title={`${activeName} Location Map`}
            src={resolvedEmbedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={`h-full w-full border-0 transition-all duration-300 ${
              mapType === "m"
                ? "dark:invert-[0.9] dark:hue-rotate-180 dark:contrast-95"
                : ""
            }`}
          />
        </div>

        {/* Optional Admin-Configured Nearby Landmarks Strip */}
        {merged.landmarks && merged.landmarks.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
            {merged.landmarks.map((item, idx) => (
              <span
                key={item.id || idx}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs text-muted-foreground"
              >
                <MapPin className="h-3 w-3 text-amber-500" />
                <strong className="font-medium text-foreground">
                  {item.label}
                </strong>
                {item.distance && <span>({item.distance})</span>}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
