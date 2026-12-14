"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  ArrowUpRight,
  Orbit,
  PauseCircle,
  PlayCircle,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Star,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { defaultTornadoItems } from "@/lib/eventsFallbackData";

const emptySubscribe = () => () => {};

function buildTornadoTiers(items) {
  const count = items.length;
  if (count === 0) return [];
  if (count === 1) return [[items[0]]];
  if (count <= 4) {
    return [items.slice(0, count - 1), [items[count - 1]]];
  }
  if (count <= 9) {
    const bottom = [items[count - 1]];
    const mid = items.slice(count - 4, count - 1);
    const top = items.slice(0, count - 4);
    return [top, mid, bottom];
  }

  const bottom = [items[count - 1]];
  const lowerMid = items.slice(count - 4, count - 1);
  const upperMid = items.slice(count - 9, count - 4);
  const top = items.slice(0, count - 9);
  return [top, upperMid, lowerMid, bottom];
}

export default function NewsTornadoVortex({
  items = defaultTornadoItems,
  itemsPerPage = 7,
  onPageChangeScrollTarget,
}) {
  const stageRef = React.useRef(null);
  const [stageWidth, setStageWidth] = React.useState(1200);
  const [hoveredId, setHoveredId] = React.useState(null);
  const [manualPause, setManualPause] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [pageTracker, setPageTracker] = React.useState({
    source: items,
    perPage: itemsPerPage,
    page: 1,
  });
  const [angle, setAngle] = React.useState(0);

  // SSR-safe mount detection without calling setState inside useEffect
  const hasMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Refs for smooth 60fps animation, pointer drag, and inertial momentum
  const angleRef = React.useRef(0);
  const velocityRef = React.useRef(0);
  const isDraggingRef = React.useRef(false);
  const dragMovedRef = React.useRef(false);
  const lastPointerXRef = React.useRef(0);
  const lastPointerTimeRef = React.useRef(0);

  const safeItems = Array.isArray(items) ? items : defaultTornadoItems;

  // Derive active page (auto-resets to 1 whenever items or itemsPerPage changes)
  const currentPage =
    pageTracker.source === items && pageTracker.perPage === itemsPerPage
      ? pageTracker.page
      : 1;

  // Measure stage width so mobile/tablet radii stay comfortably inside viewport
  React.useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth || window.innerWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const isPaused = hoveredId !== null || manualPause;
  const isPausedRef = React.useRef(isPaused);
  React.useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Pagination slice calculation
  const safePerPage = Math.max(1, itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(safeItems.length / safePerPage));
  const clampedPage = Math.min(currentPage, totalPages);

  const paginatedItems = React.useMemo(() => {
    const startIdx = (clampedPage - 1) * safePerPage;
    return safeItems.slice(startIdx, startIdx + safePerPage);
  }, [safeItems, clampedPage, safePerPage]);

  // Continuous 60fps loop: combines auto-revolution + drag/scroll inertial velocity
  React.useEffect(() => {
    if (!hasMounted) return;

    let frameId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let nextAngle = angleRef.current;

      if (!isPausedRef.current && !isDraggingRef.current) {
        nextAngle += dt * 0.28;
      }

      if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.0005) {
        nextAngle += velocityRef.current * dt;
        velocityRef.current *= Math.pow(0.04, dt);
      } else if (!isDraggingRef.current) {
        velocityRef.current = 0;
      }

      if (nextAngle !== angleRef.current) {
        angleRef.current = nextAngle;
        setAngle(nextAngle);
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [hasMounted]);

  // Horizontal trackpad swipe OR Shift + Mouse Wheel scrubbing
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      const horizontalDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey
            ? e.deltaY
            : 0;

      if (horizontalDelta !== 0) {
        e.preventDefault();
        const deltaRad = horizontalDelta * 0.0032;
        angleRef.current += deltaRad;
        velocityRef.current = deltaRad * 14;
        setAngle(angleRef.current);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  // Pointer drag handlers
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    velocityRef.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - lastPointerXRef.current;
    const dt = Math.max(0.001, (now - lastPointerTimeRef.current) / 1000);

    if (Math.abs(dx) > 4) {
      dragMovedRef.current = true;
    }

    const deltaRad = dx * 0.0055;
    angleRef.current += deltaRad;
    velocityRef.current = deltaRad / dt;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;
    setAngle(angleRef.current);
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    setTimeout(() => {
      dragMovedRef.current = false;
    }, 0);
  };

  // Impulse nudge buttons for quick spinning
  const nudgeVortex = (direction) => {
    velocityRef.current = direction * 2.4;
  };

  const handlePageChange = (newPage) => {
    const target = Math.min(totalPages, Math.max(1, newPage));
    if (target === clampedPage) return;
    setPageTracker({
      source: items,
      perPage: itemsPerPage,
      page: target,
    });
    setHoveredId(null);

    if (onPageChangeScrollTarget?.current) {
      onPageChangeScrollTarget.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const tiers = React.useMemo(
    () => buildTornadoTiers(paginatedItems),
    [paginatedItems],
  );
  const totalTiers = tiers.length;

  if (totalTiers === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border/80 bg-card/85 p-10 text-center shadow-lg backdrop-blur-md">
        <Orbit className="mx-auto mb-3 h-8 w-8 text-amber-500/70" />
        <p className="text-sm font-medium text-muted-foreground">
          No news or events found in this category.
        </p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[1440px] pt-4 pb-20 select-none">
      {/* ---------------- INTERACTION HUD & VORTEX CONTROLS ---------------- */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5 px-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-4 py-1.5 text-xs text-muted-foreground shadow-xs backdrop-blur-md">
          <Orbit
            className={`h-3.5 w-3.5 text-amber-500 ${
              isPaused && !isDragging ? "" : "animate-spin"
            }`}
          />
          <span>
            {isDragging
              ? "Spinning Vortex Manually..."
              : isPaused
                ? "Vortex Paused — Drag or Shift+Scroll to rotate"
                : "Hover to pause • Drag or Shift+Scroll to spin"}
          </span>
          <MoveHorizontal className="hidden h-3.5 w-3.5 text-amber-500/80 sm:inline" />
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 shadow-xs backdrop-blur-md">
          <button
            type="button"
            onClick={() => nudgeVortex(-1)}
            aria-label="Spin vortex counter-clockwise"
            title="Spin Left"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setManualPause((prev) => !prev)}
            aria-label={
              manualPause ? "Resume tornado rotation" : "Pause tornado rotation"
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400"
          >
            {manualPause ? (
              <>
                <PlayCircle className="h-3.5 w-3.5 text-amber-500" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <PauseCircle className="h-3.5 w-3.5 text-amber-500" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => nudgeVortex(1)}
            aria-label="Spin vortex clockwise"
            title="Spin Right"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-500"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ---------------- DRAGGABLE / SCROLLABLE TORNADO VORTEX STAGE ---------------- */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative flex touch-pan-y flex-col items-center gap-6 md:gap-8 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Central Vertical Solar Vortex Axis Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 left-1/2 -z-10 w-1.5 -translate-x-1/2 bg-gradient-to-b from-amber-500/35 via-sky-500/20 to-amber-500/45 blur-sm"
        />

        {tiers.map((tierItems, tierIdx) => {
          const funnelRatio =
            totalTiers === 1
              ? 0
              : (totalTiers - 1 - tierIdx) / (totalTiers - 1);

          const isApexTip = tierItems.length === 1;

          const desktopRadiusX = isApexTip ? 0 : 190 + funnelRatio * 340;
          const maxResponsiveRadius = Math.max(95, stageWidth * 0.34);
          const radiusX = isApexTip
            ? 0
            : Math.min(desktopRadiusX, maxResponsiveRadius);
          const radiusY = isApexTip ? 0 : 18 + funnelRatio * 26;
          const speedMultiplier = 1 + funnelRatio * 0.45;
          const baseScale = 0.9 + funnelRatio * 0.1;
          const activeAngle = hasMounted ? angle : 0;

          return (
            <div
              key={`tier-${tierIdx}`}
              className="relative flex h-[385px] w-full items-center justify-center sm:h-[415px]"
            >
              {/* Luminous Orbital Ring Guide with Revolving Planet Node */}
              {!isApexTip ? (
                <div
                  aria-hidden="true"
                  style={{
                    width: `${Math.round(Math.min(stageWidth - 24, radiusX * 2 + 270))}px`,
                    height: `${Math.round(radiusY * 2 + 64)}px`,
                  }}
                  className="pointer-events-none absolute rounded-[100%] border border-dashed border-amber-500/25 shadow-[inset_0_0_24px_rgba(245,158,11,0.04)] transition-all duration-500"
                >
                  <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-400/80 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-64 w-64 rounded-full bg-amber-500/12 blur-3xl"
                />
              )}

              {tierItems.map((item, itemIdx) => {
                const countInTier = tierItems.length;
                const theta =
                  activeAngle * speedMultiplier +
                  (itemIdx / countInTier) * Math.PI * 2 +
                  tierIdx * 0.7;

                const x = isApexTip
                  ? 0
                  : Number((Math.sin(theta) * radiusX).toFixed(2));
                const y = isApexTip
                  ? 0
                  : Number((Math.cos(theta) * radiusY).toFixed(2));
                const depth = isApexTip ? 1 : Math.cos(theta);
                const normalizedDepth = (depth + 1) / 2;

                const isFeatured = Boolean(item.featured);
                const isHovered = hoveredId === item.id;
                const isDimmed = hoveredId !== null && !isHovered;

                const depthScale = isApexTip
                  ? 0.96
                  : baseScale * (0.8 + 0.2 * normalizedDepth);
                const finalScale = isHovered ? 1.06 : depthScale;
                const depthOpacity = isApexTip
                  ? 1
                  : 0.45 + 0.55 * normalizedDepth;
                const finalOpacity = isHovered
                  ? 1
                  : isDimmed
                    ? depthOpacity * 0.5
                    : depthOpacity;

                const zIndex = isHovered
                  ? 50
                  : Math.round(20 + depth * 10) + (totalTiers - tierIdx) * 2;

                const tiltDeg = isApexTip
                  ? Math.sin(activeAngle * 1.5) * 2.2
                  : (x / Math.max(1, radiusX)) * 4.5;

                const roundedScale = Number(finalScale.toFixed(3));
                const roundedOpacity = Number(finalOpacity.toFixed(3));
                const roundedTilt = Number(tiltDeg.toFixed(2));

                return (
                  <div
                    key={item.id || itemIdx}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    style={{
                      transform: `translate3d(${x}px, ${y}px, 0) scale(${roundedScale}) rotate(${roundedTilt}deg)`,
                      opacity: roundedOpacity,
                      zIndex,
                    }}
                    className="absolute w-[255px] transition-[box-shadow,opacity] duration-300 will-change-transform sm:w-[285px] md:w-[305px]"
                  >
                    {(isHovered || isApexTip || isFeatured) && (
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-1.5 -z-10 rounded-2xl blur-md transition-opacity ${
                          isHovered
                            ? "bg-gradient-to-tr from-amber-500/50 via-orange-400/30 to-sky-400/30"
                            : isFeatured
                              ? "bg-gradient-to-tr from-amber-500/35 via-amber-400/20 to-orange-400/25"
                              : "bg-amber-500/25"
                        }`}
                      />
                    )}

                    <Link
                      href={item.slug || "/events"}
                      draggable={false}
                      onClick={(e) => {
                        if (dragMovedRef.current) {
                          e.preventDefault();
                        }
                      }}
                      className={`group block overflow-hidden rounded-2xl border bg-card/95 backdrop-blur-md transition-colors duration-300 ${
                        isHovered
                          ? "border-amber-500 shadow-[0_24px_60px_-12px_rgba(245,158,11,0.45)]"
                          : isFeatured
                            ? "border-amber-500/65 shadow-[0_14px_40px_-10px_rgba(245,158,11,0.28)] hover:border-amber-500"
                            : "border-border/85 shadow-xl hover:border-amber-500/60"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title || "Campus event"}
                            fill
                            draggable={false}
                            sizes="(max-width: 640px) 255px, (max-width: 768px) 285px, 305px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-500/10">
                            <Orbit className="h-8 w-8 text-amber-500" />
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/60 to-transparent" />

                        {item.category && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-foreground uppercase backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            {item.category}
                          </span>
                        )}

                        {isFeatured && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-slate-950 uppercase shadow-[0_0_14px_rgba(245,158,11,0.65)]">
                            <Star className="h-2.5 w-2.5 fill-slate-950" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>

                      <div className="p-5 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                          <time>{item.date}</time>
                        </div>

                        <h3 className="mt-2 line-clamp-2 text-base leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-amber-600 sm:text-lg dark:group-hover:text-amber-400">
                          <span>{item.title}</span>
                          <ArrowUpRight className="ml-1 inline-block h-4 w-4 text-amber-500 opacity-80" />
                        </h3>

                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                          {item.excerpt}
                        </p>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* ---------------- SOLAR ORBITAL PAGINATION CONTROLS ---------------- */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-col items-center justify-center gap-3 px-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 p-1.5 shadow-sm backdrop-blur-md">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={clampedPage === 1}
              onClick={() => handlePageChange(clampedPage - 1)}
              aria-label="Previous tornado page"
              className="h-8 w-8 rounded-full hover:bg-amber-500/10 hover:text-amber-600 disabled:opacity-40 dark:hover:text-amber-400"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {Array.from({ length: totalPages }, (_, idx) => {
              const pageNum = idx + 1;
              const isActive = pageNum === clampedPage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  aria-label={`Go to page ${pageNum}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`h-8 min-w-8 cursor-pointer rounded-full px-2.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={clampedPage === totalPages}
              onClick={() => handlePageChange(clampedPage + 1)}
              aria-label="Next tornado page"
              className="h-8 w-8 rounded-full hover:bg-amber-500/10 hover:text-amber-600 disabled:opacity-40 dark:hover:text-amber-400"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Showing {(clampedPage - 1) * safePerPage + 1}–
            {Math.min(clampedPage * safePerPage, safeItems.length)} of{" "}
            {safeItems.length} stories • Vortex Orbit {clampedPage} of{" "}
            {totalPages}
          </p>
        </div>
      )}
    </div>
  );
}
