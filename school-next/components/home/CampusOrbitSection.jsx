"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Orbit,
  ArrowUpRight,
} from "lucide-react";

export const defaultOrbitData = {
  eyebrow: "Campus Chronicles",
  titlePrefix: "The",
  titleHighlight: "CAMPUS",
  titleSuffix: "EXPERIENCE",
  subtitle:
    "A university journey transcends classrooms and lecture halls. Explore our student-led festivals, hackathons, and campus milestones throughout the academic year.",
  viewAllLabel: "View All Events",
  viewAllLink: "/events",
  posts: [
    {
      id: "1",
      date: "May 14, 2026",
      title: "Annual Cultural Jatra",
      excerpt:
        "A vibrant celebration of heritage, traditional music, student performances, and local culinary stalls across the main courtyard.",
      image:
        "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
      slug: "/events/annual-cultural-jatra",
      orbitTag: "Culture",
    },
    {
      id: "2",
      date: "May 22, 2026",
      title: "Spring Color Festival",
      excerpt:
        "An unforgettable afternoon filled with colors, live student bands, outdoor games, and campus-wide camaraderie.",
      image:
        "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80",
      slug: "/events/spring-color-festival",
      orbitTag: "Community",
    },
    {
      id: "3",
      date: "June 05, 2026",
      title: "Inter-House Tech & Science Expo",
      excerpt:
        "Students showcase robotics prototypes, AI applications, and sustainable engineering projects to faculty and guest judges.",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
      slug: "/events/tech-science-expo",
      orbitTag: "Innovation",
    },
    {
      id: "4",
      date: "June 18, 2026",
      title: "Dashain & Autumn Mela",
      excerpt:
        "Setting the festive mood with student-run stalls, acoustic sessions, traditional swings, and charity fundraisers.",
      image:
        "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
      slug: "/events/autumn-mela",
      orbitTag: "Festival",
    },
    {
      id: "5",
      date: "July 02, 2026",
      title: "The Amazing Campus Race",
      excerpt:
        "Teams race across campus solving logic puzzles, coding clues, and physical relay challenges for the championship trophy.",
      image:
        "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=800&q=80",
      slug: "/events/amazing-campus-race",
      orbitTag: "Sports",
    },
  ],
};

const ASYMMETRICAL_ORBIT_PATH =
  "M -30 28 C 240 28, 460 155, 675 185 C 835 208, 935 120, 865 65 C 795 10, 680 78, 725 168 C 770 258, 1060 265, 1470 215";

export default function CampusOrbitSection({ orbitData }) {
  const runwayRef = React.useRef(null);
  const targetProgressRef = React.useRef(0);
  const smoothProgressRef = React.useRef(0);
  const touchStartXRef = React.useRef(null);
  const [drawProgress, setDrawProgress] = React.useState(0);

  const posts =
    orbitData?.posts && orbitData.posts.length > 0
      ? orbitData.posts
      : defaultOrbitData.posts;

  const eyebrow = orbitData?.eyebrow ?? defaultOrbitData.eyebrow;
  const titlePrefix = orbitData?.titlePrefix ?? defaultOrbitData.titlePrefix;
  const titleHighlight =
    orbitData?.titleHighlight ?? defaultOrbitData.titleHighlight;
  const titleSuffix = orbitData?.titleSuffix ?? defaultOrbitData.titleSuffix;
  const subtitle = orbitData?.subtitle ?? defaultOrbitData.subtitle;
  const viewAllLabel = orbitData?.viewAllLabel ?? defaultOrbitData.viewAllLabel;
  const viewAllLink = orbitData?.viewAllLink ?? defaultOrbitData.viewAllLink;

  const [activeIndex, setActiveIndex] = React.useState(
    posts.length > 1 ? 1 : 0,
  );

  React.useEffect(() => {
    let animationFrameId;

    const updateTargetProgress = () => {
      if (!runwayRef.current) return;
      const rect = runwayRef.current.getBoundingClientRect();
      const stickyOffset = 96;
      const totalRunway = Math.max(1, rect.height - window.innerHeight);

      // Ribbon finishes drawing halfway through the sticky runway
      const ribbonScrollSpan = totalRunway * 0.5;
      const scrolled = stickyOffset - rect.top;
      const raw = scrolled / Math.max(1, ribbonScrollSpan);

      targetProgressRef.current = Math.min(1, Math.max(0, raw));
    };

    const animate = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(diff) > 0.0005) {
        smoothProgressRef.current += diff * 0.08;
        setDrawProgress(smoothProgressRef.current);
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    updateTargetProgress();
    window.addEventListener("scroll", updateTargetProgress, { passive: true });
    window.addEventListener("resize", updateTargetProgress);
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", updateTargetProgress);
      window.removeEventListener("resize", updateTargetProgress);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const total = posts.length;
  const safeActiveIndex = activeIndex >= total ? 0 : activeIndex;

  const handlePrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const getRelativeOffset = (index) => {
    let diff = index - safeActiveIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  // Touch swipe handlers for mobile carousel
  const onTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) handlePrev();
      else handleNext();
    }
    touchStartXRef.current = null;
  };

  return (
    /* 210vh scroll runway holds CampusOrbitSection pinned so the ribbon finishes drawing before the next section slides over */
    <div ref={runwayRef} className="relative z-10 min-h-[210vh]">
      <section className="sticky top-16 overflow-hidden py-12 md:py-16">
        {/* ---------------- SCROLL-DRAWN ASYMMETRICAL ORBITAL RIBBON ---------------- */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 left-0 z-0 w-full overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 310"
            fill="none"
            preserveAspectRatio="none"
            className="h-[200px] w-full sm:h-[260px] md:h-[310px]"
          >
            <defs>
              <linearGradient
                id="solarWaveGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="32%" stopColor="#f59e0b" />
                <stop offset="68%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>

              <filter
                id="ribbonGlow"
                x="-10%"
                y="-20%"
                width="120%"
                height="140%"
              >
                <feGaussianBlur stdDeviation="5" result="blur" />
              </filter>
            </defs>

            {/* Subtle faint guide track */}
            <path
              d={ASYMMETRICAL_ORBIT_PATH}
              stroke="url(#solarWaveGradient)"
              strokeOpacity="0.16"
              strokeWidth="2"
              strokeDasharray="6 8"
            />

            {/* Soft Glow Aura Layer */}
            <path
              d={ASYMMETRICAL_ORBIT_PATH}
              stroke="url(#solarWaveGradient)"
              strokeOpacity="0.45"
              strokeWidth="10"
              strokeLinecap="round"
              filter="url(#ribbonGlow)"
              pathLength="1"
              strokeDasharray="1"
              style={{
                strokeDashoffset: 1 - drawProgress,
              }}
            />

            {/* Crisp Bold Foreground Ribbon */}
            <path
              d={ASYMMETRICAL_ORBIT_PATH}
              stroke="url(#solarWaveGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              style={{
                strokeDashoffset: 1 - drawProgress,
              }}
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* ---------------- SECTION HEADER ---------------- */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase backdrop-blur-xs dark:text-amber-400">
                <Orbit className="h-3.5 w-3.5" />
                <span>{eyebrow}</span>
              </div>

              <h2 className="mt-2 text-3xl font-light tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                {titlePrefix}{" "}
                <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 bg-clip-text font-extrabold tracking-normal text-transparent">
                  {titleHighlight}
                </span>
                <span className="block font-light text-muted-foreground">
                  {titleSuffix}
                </span>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {subtitle}
              </p>
            </div>

            <div className="hidden md:block">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full border-border/80 bg-card/70 px-5 backdrop-blur-md hover:border-amber-500/50"
              >
                <Link
                  href={viewAllLink}
                  className="inline-flex items-center gap-1.5"
                >
                  <span>{viewAllLabel}</span>
                  <ArrowUpRight className="h-4 w-4 text-amber-500" />
                </Link>
              </Button>
            </div>
          </div>

          {/* ---------------- SOLAR ORBIT 3-CARD CAROUSEL ---------------- */}
          <div
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="relative mt-8 flex h-[430px] items-center justify-center sm:h-[465px]"
          >
            {posts.map((post, index) => {
              const offset = getRelativeOffset(index);
              const isCenter = offset === 0;
              const isLeft = offset === -1;
              const isRight = offset === 1;
              const isVisibleCard = isCenter || isLeft || isRight;

              let transformClass =
                "translate-x-0 translate-y-24 scale-75 opacity-0 pointer-events-none z-0";

              if (isCenter) {
                transformClass =
                  "translate-x-0 translate-y-0 scale-100 rotate-0 opacity-100 z-30";
              } else if (isLeft) {
                transformClass =
                  "-translate-x-[58%] sm:-translate-x-[88%] lg:-translate-x-[108%] translate-y-8 sm:translate-y-10 scale-[0.84] -rotate-6 opacity-80 hover:opacity-100 z-20 cursor-pointer";
              } else if (isRight) {
                transformClass =
                  "translate-x-[58%] sm:translate-x-[88%] lg:translate-x-[108%] translate-y-8 sm:translate-y-10 scale-[0.84] rotate-6 opacity-80 hover:opacity-100 z-20 cursor-pointer";
              }

              return (
                <div
                  key={post.id || index}
                  onClick={() => {
                    if (!isCenter && isVisibleCard) setActiveIndex(index);
                  }}
                  className={`absolute w-[285px] transition-all duration-500 ease-out sm:w-[335px] md:w-[360px] ${transformClass}`}
                >
                  {isCenter && (
                    <div
                      aria-hidden="true"
                      className="absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-tr from-amber-500/30 via-orange-500/15 to-amber-400/30 blur-lg"
                    />
                  )}

                  <article
                    className={`group overflow-hidden rounded-2xl border bg-card/90 backdrop-blur-md transition-all duration-300 ${
                      isCenter
                        ? "border-amber-500/40 shadow-2xl"
                        : "border-border/80 shadow-lg"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      {post.image ? (
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 285px, (max-width: 768px) 335px, 360px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-500/10">
                          <Orbit className="h-8 w-8 text-amber-500" />
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/60 to-transparent" />

                      {post.orbitTag && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-2.5 py-0.5 text-[11px] font-semibold text-foreground backdrop-blur-sm">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          {post.orbitTag}
                        </span>
                      )}
                    </div>

                    <div className="p-5 text-center">
                      <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                        <time>{post.date}</time>
                      </div>

                      <h3 className="mt-2 line-clamp-1 text-lg font-bold tracking-tight text-foreground">
                        {isCenter ? (
                          <Link
                            href={post.slug || "/events"}
                            className="inline-flex items-center gap-1 transition-colors hover:text-amber-500"
                          >
                            <span>{post.title}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-500" />
                          </Link>
                        ) : (
                          post.title
                        )}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {post.excerpt}
                      </p>

                      {isCenter && (
                        <div className="mt-4 pt-1">
                          <Link
                            href={post.slug || "/events"}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 transition hover:underline dark:text-amber-400"
                          >
                            <span>Explore Event Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* ---------------- ORBITAL ARC TRACK & CONTROLS ---------------- */}
          <div className="relative mt-4 flex flex-col items-center">
            <div className="relative flex w-full max-w-md items-center justify-center">
              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-transparent via-amber-500/45 to-transparent"
              />

              <div className="absolute flex items-center gap-4 rounded-full border border-border/60 bg-background/85 px-4 py-1.5 shadow-sm backdrop-blur-md">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handlePrev}
                  aria-label="Previous campus story"
                  className="h-8 w-8 rounded-full border-amber-500/30 hover:border-amber-500 hover:bg-amber-500/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-2">
                  {posts.map((post, idx) => {
                    const active = idx === safeActiveIndex;
                    return (
                      <button
                        key={post.id || idx}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View ${post.title}`}
                        className={`cursor-pointer rounded-full transition-all duration-300 ${
                          active
                            ? "h-2.5 w-6 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]"
                            : "h-2 w-2 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                        }`}
                      />
                    );
                  })}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  aria-label="Next campus story"
                  className="h-8 w-8 rounded-full border-amber-500/30 hover:border-amber-500 hover:bg-amber-500/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="mt-7 md:hidden">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full px-6"
              >
                <Link href={viewAllLink}>{viewAllLabel}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
